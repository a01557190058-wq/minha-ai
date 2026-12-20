"""FastAPI app — Minha AI RAG backend.

Run: uvicorn app.main:app --port 8000   (or: python main.py from api/)
All endpoints are unauthenticated for demo EXCEPT profile/saved which accept
an optional `Authorization: Bearer <token>` from /api/auth/*; anonymous saved
items are kept client-side by the web app as a graceful fallback.
"""
import json, re, time
from collections import defaultdict, deque
from typing import Optional

from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from . import db
from .config import BRAND_NAME_AR, BRAND_NAME_EN, CORS_ORIGINS, EMBEDDING_MODEL
from .normalize import sanitize, is_arabic
from .rag import FALLBACK_AR, FALLBACK_EN, answer, deadlines, draft, eligibility
from .store import STORE

app = FastAPI(title=f"{BRAND_NAME_EN} API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS,
                   allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
                   allow_methods=["*"], allow_headers=["*"])
db.init()

# --- tiny in-memory rate limiter (30 chat calls / minute / IP) -------------
_hits = defaultdict(deque)
def _rate(ip: str):
    now = time.time(); q = _hits[ip]
    while q and q[0] < now - 60: q.popleft()
    if len(q) >= 30: raise HTTPException(429, "rate_limited — تم تجاوز حد الطلبات، حاول بعد دقيقة")
    q.append(now)

def _user(authorization: Optional[str]):
    if authorization and authorization.lower().startswith("bearer "):
        return db.user_from_token(authorization[7:].strip())
    return None

def _require_user(authorization):
    u = _user(authorization)
    if not u: raise HTTPException(401, "login_required")
    return u

# --- schemas ---------------------------------------------------------------
class ChatIn(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    lang: Optional[str] = None
    filters: Optional[dict] = None
    profile: Optional[dict] = None
    selected_opportunity_id: Optional[str] = None

class EligibilityIn(BaseModel):
    profile: dict = {}
    opportunity_id: Optional[str] = None
    question: Optional[str] = None

class DraftIn(BaseModel):
    type: str = Field("motivation", pattern="^(motivation|recommendation|cv)$")
    profile: dict = {}
    opportunity_id: Optional[str] = None
    lang: str = "ar"

class AuthIn(BaseModel):
    name: Optional[str] = None
    email: str
    password: str = Field(..., min_length=6, max_length=128)

class SaveIn(BaseModel):
    opportunity_id: str

class ContactIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str
    org: Optional[str] = ""
    message: str = Field(..., min_length=10, max_length=4000)

# --- endpoints -------------------------------------------------------------
@app.get("/health")
def health():
    return {"ok": True, "brand": BRAND_NAME_EN, "brand_ar": BRAND_NAME_AR,
            "embedding_model": EMBEDDING_MODEL, "chunks": len(STORE.chunks), "docs": len(STORE.by_doc),
            "opportunities": len(STORE.opportunities)}

@app.get("/api/opportunities")
def opportunities(q: str = "", country: str = "", level: str = "", field: str = "", sort: str = "deadline"):
    out = STORE.opportunities
    if country: out = [o for o in out if country in (o.get("country",""), o.get("country_en",""))]
    if level: out = [o for o in out if level in (o.get("level") or [])]
    if field: out = [o for o in out if field in (o.get("field") or []) or "General" in (o.get("field") or [])]
    if q:
        hits = STORE.search(q, {}, top_k=50)
        rank = {h["chunk"].doc_id: h["score"] for h in hits}
        out = sorted(out, key=lambda o: -rank.get(o["id"], -1))
    elif sort == "deadline": out = sorted(out, key=lambda o: o.get("deadline") or "9999")
    return {"count": len(out), "items": out}

@app.get("/api/opportunities/{opp_id}")
def opportunity(opp_id: str):
    o = STORE.opp_by_id.get(opp_id)
    if not o: raise HTTPException(404, "not_found")
    return o

@app.get("/api/deadlines")
def deadlines_ep(within_days: int = 365):
    return {"items": deadlines(within_days)}

@app.post("/api/chat")
def chat(body: ChatIn, authorization: Optional[str] = Header(None)):
    msg = sanitize(body.message)
    if not msg: raise HTTPException(400, "empty_message")
    res = answer(msg, body.filters or {})
    db.log_question(msg, res["lang"], res["hits"] if res["grounded"] else 0)
    res["fallback_message"] = FALLBACK_AR if res["lang"] == "ar" else FALLBACK_EN
    u = _user(authorization)
    res["saved_ids"] = db.saved_ids(u["email"]) if u else []
    return res

@app.post("/api/chat/stream")
def chat_stream(body: ChatIn):
    """SSE: token events then a final `meta` event with citations + cards."""
    msg = sanitize(body.message)
    res = answer(msg, body.filters or {})
    db.log_question(msg, res["lang"], res["hits"] if res["grounded"] else 0)
    def gen():
        for tok in re.findall(r"\S+\s*|\s+", res["answer"]):
            yield f"data: {json.dumps({'type':'token','text':tok}, ensure_ascii=False)}\n\n"
        yield f"data: {json.dumps({'type':'meta','grounded':res['grounded'],'lang':res['lang'],'sources':res['sources'],'cards':res['cards'],'rewritten_query':res['rewritten_query']}, ensure_ascii=False)}\n\n"
    return StreamingResponse(gen(), media_type="text/event-stream")

@app.post("/api/eligibility")
def eligibility_ep(body: EligibilityIn):
    return eligibility(body.profile or {}, body.opportunity_id, body.question)

@app.post("/api/draft")
def draft_ep(body: DraftIn):
    if body.opportunity_id is None and body.profile.get("interested_opportunity_id"):
        body.opportunity_id = body.profile["interested_opportunity_id"]
    return draft(body.type, body.profile or {}, body.opportunity_id, body.lang)

@app.post("/api/auth/signup")
def signup(body: AuthIn):
    try: return db.signup(body.name or "", body.email, body.password)
    except ValueError as e: raise HTTPException(409, str(e))

@app.post("/api/auth/login")
def login_ep(body: AuthIn):
    try: return db.login(body.email, body.password)
    except ValueError as e: raise HTTPException(401, str(e))

@app.get("/api/auth/me")
def me(authorization: Optional[str] = Header(None)):
    return _require_user(authorization) | {"saved_ids": db.saved_ids(_require_user(authorization)["email"])}

@app.post("/api/profile")
def save_profile(body: dict, authorization: Optional[str] = Header(None)):
    u = _require_user(authorization); db.save_profile(u["email"], body); return {"ok": True, "profile": body}

@app.post("/api/saved")
def toggle_saved(body: SaveIn, authorization: Optional[str] = Header(None)):
    u = _require_user(authorization)
    return {"saved": db.toggle_saved(u["email"], body.opportunity_id), "saved_ids": db.saved_ids(u["email"])}

@app.get("/api/saved")
def saved_list(authorization: Optional[str] = Header(None)):
    u = _require_user(authorization)
    return {"saved_ids": db.saved_ids(u["email"])}

@app.post("/api/contact")
def contact(body: ContactIn):
    if "@" not in body.email: raise HTTPException(400, "invalid_email")
    db.add_contact(body.name, body.email, body.org or "", sanitize(body.message))
    return {"ok": True}

# --- admin (demo-grade token: set ADMIN_TOKEN env in production) ----------
import os
def _admin(x_admin_token: Optional[str] = Header(None)):
    tok = os.environ.get("ADMIN_TOKEN", "")
    if tok and x_admin_token != tok: raise HTTPException(403, "admin_token_required")

@app.get("/api/admin/analytics")
def admin_analytics(x_admin_token: Optional[str] = Header(None)):
    _admin(x_admin_token); return db.analytics() | {"index": {"chunks": len(STORE.chunks), "docs": len(STORE.by_doc), "embedding_model": EMBEDDING_MODEL}}

@app.get("/api/admin/unanswered")
def admin_unanswered(x_admin_token: Optional[str] = Header(None)):
    _admin(x_admin_token); return {"items": db.unanswered()}

@app.post("/api/admin/reindex")
def admin_reindex(x_admin_token: Optional[str] = Header(None)):
    _admin(x_admin_token); return STORE.reindex()

@app.post("/api/admin/upload")
async def admin_upload(file: UploadFile = File(...), title: str = Form(""), x_admin_token: Optional[str] = Header(None)):
    _admin(x_admin_token)
    raw = (await file.read()).decode("utf-8", errors="ignore")
    name = file.filename or "document"
    meta = {"source_url": "", "last_verified": None}
    if name.lower().endswith(".json"):
        try:
            data = json.loads(raw)
            items = data.get("scholarships", data if isinstance(data, list) else [])
            added = 0
            for s in items:
                if s.get("id") and s.get("title_ar"):
                    STORE.opportunities.append(s); STORE.opp_by_id[s["id"]] = s; added += 1
            from .store import chunks_from_scholarship
            for s in items:
                if s.get("id") in STORE.opp_by_id: STORE.chunks += list(chunks_from_scholarship(s))
            STORE._build(); STORE._qdrant_best_effort()
            return {"ok": True, "added_opportunities": added, "chunks": len(STORE.chunks)}
        except Exception as e: raise HTTPException(400, f"bad_json: {e}")
    if name.lower().endswith(".csv"):
        import csv, io
        rows = list(csv.DictReader(io.StringIO(raw)))
        text = "\n".join(" ".join(str(v) for v in r.values()) for r in rows)
    elif name.lower().endswith((".pdf",)):
        # Minimal text extraction: pull printable strings; production should use PyMuPDF (see ingest/README).
        text = " ".join(re.findall(r"\(([^()]*)\)", raw)) or raw[:200_000]
    else:
        text = raw
    doc_id = STORE.add_document(title or name, text[:200_000], meta)
    return {"ok": True, "doc_id": doc_id, "chunks_now": len(STORE.chunks)}
