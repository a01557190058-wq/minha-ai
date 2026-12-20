"""Hybrid retrieval store: BM25 (keyword) + n-gram vector cosine + rerank boosts.

Vector backend is interchangeable:
  * default  : in-process hashed n-gram vectors (works offline, zero keys) — the
               production swap is EMBEDDING_API_URL -> BGE-M3 / multilingual-e5.
  * Qdrant   : if QDRANT_URL is set we also upsert dense hashed vectors and try a
               Qdrant query; ANY failure falls back silently to the local index,
               so `docker compose up` and bare-metal runs behave identically.
"""
import hashlib, json, math, re, urllib.request
from collections import Counter, defaultdict
from datetime import date
from .config import QDRANT_URL, QDRANT_COLLECTION, EMBEDDING_MODEL
from .normalize import tokenize, ngrams, normalize_ar

DIM = 512
def dense_vec(grams):
    v = [0.0]*DIM
    for g in grams: v[int(hashlib.md5(g.encode()).hexdigest(), 16) % DIM] += 1.0
    n = math.sqrt(sum(x*x for x in v)) or 1.0
    return [x/n for x in v]

class Chunk:
    __slots__ = ("id","doc_id","title","text","meta","tokens","vec")
    def __init__(self, cid, doc_id, title, text, meta):
        self.id, self.doc_id, self.title, self.text, self.meta = cid, doc_id, title, text, meta
        self.tokens = tokenize(text); self.vec = dense_vec(ngrams(text))

def chunks_from_scholarship(s: dict):
    meta = {k: s.get(k) for k in ("provider","country","country_en","level","field","deadline","funding_amount","gpa_min","source_url","last_verified","placeholder")}
    base = f"{s.get('title_ar','')} {s.get('title_en','')} {s.get('provider','')} {' '.join(s.get('level') or [])} {' '.join(s.get('field') or [])} {s.get('country','')} {s.get('country_en','')} {s.get('tags_ar','')} {s.get('tags_en','')}"
    yield Chunk(f"{s['id']}#overview", s["id"], s.get("title_ar") or s.get("title_en",""),
        f"{base}. {s.get('description_ar','')} {s.get('description_en','')}", {**meta, "section":"overview"})
    yield Chunk(f"{s['id']}#eligibility", s["id"], s.get("title_ar") or s.get("title_en",""),
        f"{base}. شروط الأهلية eligibility: {s.get('eligibility_ar','')} {s.get('eligibility_en','')} funding: {s.get('funding_amount','')} {s.get('funding_amount_en','')} deadline آخر موعد: {s.get('deadline','')}", {**meta, "section":"eligibility"})

def chunks_from_text(doc_id, title, text, meta=None):
    """Semantic-ish chunking: split on headings/paragraphs with overlap, cap ~900 chars."""
    paras = [p.strip() for p in re.split(r"\n{2,}|(?=^#{1,3}\s)", text) if p.strip()]
    out, buf = [], ""
    for p in paras:
        if len(buf) + len(p) > 900 and buf:
            out.append(buf); buf = buf[-160:] + "\n" + p
        else: buf = (buf + "\n" + p) if buf else p
    if buf.strip(): out.append(buf)
    for i, c in enumerate(out or [text[:900]]):
        yield Chunk(f"{doc_id}#{i}", doc_id, title, c, {**(meta or {}), "section": f"part{i+1}"})

class HybridStore:
    def __init__(self):
        self.chunks = []; self.by_doc = {}
        self._load_seed(); self._load_uploaded(); self._build(); self._qdrant_best_effort()

    def _load_seed(self):
        from .config import SEED_PATH
        if SEED_PATH.exists():
            d = json.loads(SEED_PATH.read_text(encoding="utf-8"))
            self.opportunities = d.get("scholarships", [])
            for s in self.opportunities: self.chunks += list(chunks_from_scholarship(s))

    def _load_uploaded(self):
        from .config import UPLOAD_STORE
        self.uploaded_docs = []
        if UPLOAD_STORE.exists():
            try: self.uploaded_docs = json.loads(UPLOAD_STORE.read_text(encoding="utf-8"))
            except Exception: self.uploaded_docs = []
            for d in self.uploaded_docs: self.chunks += list(chunks_from_text(d["id"], d["title"], d["text"], d.get("meta")))

    def _build(self):
        self.by_doc = defaultdict(list)
        self.df = Counter()
        for c in self.chunks:
            self.by_doc[c.doc_id].append(c)
            for t in set(c.tokens): self.df[t] += 1
        self.N = max(1, len(self.chunks))
        self.avgdl = (sum(len(c.tokens) for c in self.chunks)/self.N) or 1.0
        self.opp_by_id = {o["id"]: o for o in getattr(self, "opportunities", [])}

    def add_document(self, title, text, meta=None) -> str:
        import uuid
        doc_id = "upload-" + uuid.uuid4().hex[:8]
        doc = {"id": doc_id, "title": title, "text": text[:200_000], "meta": meta or {}}
        self.uploaded_docs.append(doc)
        from .config import UPLOAD_STORE
        UPLOAD_STORE.parent.mkdir(parents=True, exist_ok=True)
        UPLOAD_STORE.write_text(json.dumps(self.uploaded_docs, ensure_ascii=False), encoding="utf-8")
        self.chunks += list(chunks_from_text(doc_id, title, text, meta)); self._build(); self._qdrant_best_effort()
        return doc_id

    def reindex(self):
        self.chunks = []; self._load_seed()
        for d in self.uploaded_docs: self.chunks += list(chunks_from_text(d["id"], d["title"], d["text"], d.get("meta")))
        self._build(); self._qdrant_best_effort()
        return {"chunks": len(self.chunks), "docs": len(self.by_doc), "embedding_model": EMBEDDING_MODEL}

    # ---- scoring ---------------------------------------------------------
    def _bm25(self, qtoks):
        scores = defaultdict(float); k1, b = 1.5, 0.75
        qset = Counter(qtoks)
        for c in self.chunks:
            if not c.tokens: continue
            tf = Counter(c.tokens); dl = len(c.tokens)
            s = 0.0
            for t, qw in qset.items():
                if t not in tf: continue
                idf = math.log(1 + (self.N - self.df[t] + 0.5) / (self.df[t] + 0.5))
                f = tf[t]; s += qw * idf * (f*(k1+1)) / (f + k1*(1-b+b*dl/self.avgdl))
            if s: scores[c.id] = s
        return scores

    def search(self, query, filters=None, top_k=6, rewritten=None):
        filters = filters or {}
        qtext = rewritten if rewritten is not None else query
        qtoks = tokenize(qtext); qgrams = ngrams(qtext); qvec = dense_vec(qgrams)
        bm = self._bm25(qtoks)
        maxbm = max(bm.values()) if bm else 1.0
        today = date.today().isoformat()
        # infer intended level/field from the query text itself (chat users rarely pass filters)
        nq = normalize_ar(qtext)
        inferred_level = ("MSc" if any(w in nq for w in ("ماجستير", "ماستر", "masters")) else
                          "PhD" if any(w in nq for w in ("دكتوراه", "دكتورا", "phd")) else
                          "BSc" if any(w in nq for w in ("بكالوريوس", "ليسانس", "bachelor", "undergraduate")) else None)
        FIELD_WORDS = {"Engineering": ("هندس", "هندسه", "engineering"), "Data": ("ذكاء اصطناعي", "بيانات", "data", "ai", "حاسوب", "كمبيوتر"),
                       "Medicine": ("طب", "طبي", "medicine", "medical"), "Science": ("علوم", "science", "فيزياء", "كيمياء"),
                       "Law": ("قانون", "law"), "Public Policy": ("سياسه", "سياسات", "public policy"),
                       "Business": ("تجاره", "اداره اعمال", "business", "mba"), "Research": ("بحث", "research"), "Public Health": ("صحه عامه", "public health")}
        inferred_fields = {f for f, ws in FIELD_WORDS.items() if any(w in nq for w in ws)}
        scored = []
        for c in self.chunks:
            cos = sum(a*b for a, b in zip(qvec, c.vec))
            bmn = (bm.get(c.id, 0.0)/maxbm) if maxbm else 0.0
            score = 0.55*cos + 0.45*bmn
            m = c.meta
            # reranker-ish boosts / penalties
            if filters.get("country"):
                score += 0.12 if normalize_ar(str(m.get("country",""))) == normalize_ar(filters["country"]) else -0.10
            if filters.get("level"):
                score += 0.12 if filters["level"] in (m.get("level") or []) else -0.12
            if filters.get("field"):
                score += 0.08 if (filters["field"] in (m.get("field") or []) or "General" in (m.get("field") or [])) else -0.06
            elif inferred_fields:
                doc_fields = set(m.get("field") or [])
                score += 0.10 if doc_fields & inferred_fields else (-0.04 if "General" in doc_fields else -0.08)
            if not filters.get("level") and inferred_level:
                score += 0.07 if inferred_level in (m.get("level") or []) else -0.05
            if m.get("deadline") and m["deadline"] < today: score -= 0.25  # passed deadlines sink (still citable, UI badges them)
            if normalize_ar(c.title) and any(t in normalize_ar(c.title) for t in qtoks if len(t) > 3): score += 0.05
            scored.append((score, cos, bmn, c))
        scored.sort(key=lambda x: -x[0])
        # dedupe to doc level, keep best chunk per doc, then take top_k docs x best chunk
        seen, out = set(), []
        for score, cos, bmn, c in scored:
            if c.doc_id in seen: continue
            seen.add(c.doc_id)
            out.append({"score": round(score,4), "cosine": round(cos,4), "bm25": round(bmn,4), "chunk": c, "meta": c.meta})
            if len(out) >= top_k: break
        return out

    def _qdrant_best_effort(self):
        """Mirror vectors into Qdrant when configured; never fatal (local index stays authoritative offline)."""
        if not QDRANT_URL: return
        try:
            base = QDRANT_URL.rstrip("/")
            def call(method, path, body=None):
                req = urllib.request.Request(base+path, method=method,
                    data=json.dumps(body).encode() if body is not None else None,
                    headers={"Content-Type":"application/json"})
                return urllib.request.urlopen(req, timeout=5).read()
            call("PUT", f"/collections/{QDRANT_COLLECTION}", {"vectors": {"size": DIM, "distance": "Cosine"}})
            pts = [{"id": i+1, "vector": c.vec, "payload": {"chunk_id": c.id, "doc_id": c.doc_id, "title": c.title}} for i, c in enumerate(self.chunks)]
            for i in range(0, len(pts), 100): call("PUT", f"/collections/{QDRANT_COLLECTION}/points", {"points": pts[i:i+100]})
        except Exception:
            pass  # offline/dev fallback: local hybrid index already built

STORE = HybridStore()
