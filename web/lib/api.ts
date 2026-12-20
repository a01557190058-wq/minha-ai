import { BRAND } from "./brand";
import { SEED_OPPS, Opp } from "./seed";

const API = BRAND.apiUrl;

export interface Source { n: number; id: string; title: string; provider?: string; source_url: string; last_verified?: string; deadline?: string; stale?: boolean; excerpt?: string; score?: number }
export interface ChatResult { answer: string; sources: Source[]; cards: Opp[]; grounded: boolean; lang: string; hits?: number }

function authHeaders(): Record<string, string> {
  try { const t = localStorage.getItem("minha_token"); return t ? { Authorization: `Bearer ${t}` } : {}; } catch { return {}; }
}

/** Offline fallback engine: keyword search over the bundled seed so the demo
 *  (and the whole chat UI) still works if the API container is unreachable.
 *  It mirrors the backend contract: grounded list, or an explicit not-found. */
export function localChat(message: string, lang: string): ChatResult {
  const q = message.toLowerCase();
  const scored = SEED_OPPS.map((o) => {
    const hay = `${o.title_ar} ${o.title_en} ${o.provider} ${o.country} ${o.country_en} ${(o.level || []).join(" ")} ${(o.field || []).join(" ")} ${o.description_ar} ${o.description_en} ${o.eligibility_ar} ${o.eligibility_en} ${o.tags_ar || ""} ${o.tags_en || ""}`.toLowerCase();
    let s = 0;
    for (const w of q.split(/[\s؟?.,]+/).filter((x) => x.length >= 3)) if (hay.includes(w)) s += w.length;
    if (q.includes("هندس") && (o.field || []).includes("Engineering")) s += 40;
    if ((q.includes("ماجستير") || q.includes("master")) && (o.level || []).includes("MSc")) s += 25;
    if ((q.includes("دكتوراه") || q.includes("phd")) && (o.level || []).includes("PhD")) s += 25;
    if ((q.includes("بكالوريوس") || q.includes("bachelor")) && (o.level || []).includes("BSc")) s += 25;
    return { o, s };
  }).sort((a, b) => b.s - a.s).filter((x) => x.s >= 8).slice(0, 4);
  const ar = lang === "ar";
  if (!scored.length) {
    return { answer: ar
      ? "لم أجد هذه المعلومة في قاعدة المعرفة الموثّقة لديّ (وضع عدم الاتصال: الخادم غير متاح حاليًا)، ولا أريد أن أخمّن. جرّب اسم المنحة أو الدولة أو الدرجة."
      : "I could not find this in the verified knowledge base (offline mode: API unreachable), and I won't guess. Try a scholarship name, country, or degree level.",
      sources: [], cards: [], grounded: false, lang };
  }
  const sources: Source[] = scored.map((x, i) => ({ n: i + 1, id: x.o.id, title: x.o.title_ar, provider: x.o.provider, source_url: x.o.source_url, last_verified: x.o.last_verified, deadline: x.o.deadline, excerpt: x.o.description_ar }));
  const answer = (ar ? "وجدت نتائج موثّقة (وضع عدم الاتصال — بيانات محلية):\n" : "Verified results (offline mode — local data):\n") +
    scored.map((x, i) => `• **${ar ? x.o.title_ar : x.o.title_en}** [${i + 1}] — ${ar ? x.o.description_ar : x.o.description_en} (${ar ? "آخر موعد" : "Deadline"}: ${x.o.deadline})`).join("\n");
  return { answer, sources, cards: scored.map((x) => x.o), grounded: true, lang };
}

export async function chatApi(message: string, lang: string, filters?: Record<string, string>): Promise<ChatResult> {
  try {
    const r = await fetch(`${API}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json", ...authHeaders() }, body: JSON.stringify({ message, lang, filters: filters || {} }), signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error("api");
    const d = await r.json();
    return { answer: d.answer, sources: d.sources || [], cards: d.cards || [], grounded: !!d.grounded, lang: d.lang || lang, hits: d.hits };
  } catch { return localChat(message, lang); }
}

/** SSE streaming from /api/chat/stream; falls back to plain chatApi (word-by-word chunking). */
export async function chatStream(message: string, lang: string, onToken: (t: string) => void, filters?: Record<string, string>): Promise<ChatResult> {
  try {
    const r = await fetch(`${API}/api/chat/stream`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, lang, filters: filters || {} }), signal: AbortSignal.timeout(30000) });
    if (!r.ok || !r.body) throw new Error("stream");
    const reader = r.body.getReader(); const dec = new TextDecoder();
    let buf = "", final: ChatResult | null = null, acc = "";
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n"); buf = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.type === "token") { acc += ev.text; onToken(ev.text); }
          if (ev.type === "meta") final = { answer: acc, sources: ev.sources || [], cards: ev.cards || [], grounded: !!ev.grounded, lang: ev.lang || lang };
        } catch {}
      }
    }
    if (final) { if (!acc) final.answer = acc; return final; }
    throw new Error("no-meta");
  } catch {
    const res = await chatApi(message, lang, filters);
    for (const tok of res.answer.match(/\S+\s*|\s+/g) || []) { onToken(tok); await new Promise((s) => setTimeout(s, 12)); }
    return res;
  }
}

export async function fetchOpportunities(params: Record<string, string>): Promise<Opp[]> {
  try {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    const r = await fetch(`${API}/api/opportunities?${qs}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error("api");
    const d = await r.json(); return d.items || [];
  } catch {
    let out = [...SEED_OPPS];
    if (params.country) out = out.filter((o) => params.country === o.country || params.country === o.country_en);
    if (params.level) out = out.filter((o) => (o.level || []).includes(params.level));
    if (params.field) out = out.filter((o) => (o.field || []).includes(params.field) || (o.field || []).includes("General"));
    if (params.q) { const q = params.q.toLowerCase(); out = out.filter((o) => `${o.title_ar} ${o.title_en} ${o.provider} ${o.country} ${o.country_en} ${(o.field || []).join(" ")}`.toLowerCase().includes(q)); }
    return out.sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""));
  }
}

export async function eligibilityApi(profile: any, opportunityId?: string) {
  try {
    const r = await fetch(`${API}/api/eligibility`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile, opportunity_id: opportunityId || null }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error("api"); return await r.json();
  } catch {
    const o = SEED_OPPS.find((x) => x.id === opportunityId); if (!o) return null;
    const checks: any[] = []; let ok = 0;
    const add = (ar: string, en: string, pass: boolean, detail = "") => { checks.push({ ar, en, ok: !!pass, detail }); if (pass) ok++; };
    if (profile.gpa) add("المعدل الأدنى التقريبي", "Approx. min GPA", Number(profile.gpa) >= (o.gpa_min || 0), `${profile.gpa} / ${o.gpa_min}`);
    if (profile.level) add("الدرجة", "Level", (o.level || []).includes(profile.level));
    if (profile.field) add("التخصص", "Field", (o.field || []).includes(profile.field) || (o.field || []).includes("General"));
    const dl = Math.ceil((new Date(o.deadline + "T23:59:59").getTime() - Date.now()) / 86400000);
    add("الموعد لم يمر", "Deadline open", dl >= 0, o.deadline);
    return { opportunity: o, checks, score_pct: checks.length ? Math.round(100 * ok / checks.length) : 0, missing: checks.filter((c) => !c.ok) };
  }
}

export async function draftApi(type: string, profile: any, opportunityId: string | undefined, lang: string) {
  try {
    const r = await fetch(`${API}/api/draft`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, profile, opportunity_id: opportunityId || null, lang }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error("api"); return await r.json();
  } catch { return localChat(`خطاب دافع ${opportunityId || ""}`, lang); }
}

export function getSaved(): string[] { try { return JSON.parse(localStorage.getItem("minha_saved") || "[]"); } catch { return []; } }
export function setSaved(ids: string[]) { try { localStorage.setItem("minha_saved", JSON.stringify(ids)); } catch {} }
export async function toggleSavedApi(id: string): Promise<string[]> {
  let ids = getSaved();
  ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  setSaved(ids);
  try {
    const t = localStorage.getItem("minha_token");
    if (t) await fetch(`${API}/api/saved`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify({ opportunity_id: id }), signal: AbortSignal.timeout(6000) });
  } catch {}
  return ids;
}
export function getProfile(): any { try { return JSON.parse(localStorage.getItem("minha_profile") || "{}"); } catch { return {}; } }
export function setProfile(p: any) { try { localStorage.setItem("minha_profile", JSON.stringify(p)); } catch {} }
