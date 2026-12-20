"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Copy, Check, Bookmark, FileText, ClipboardCheck, ExternalLink, ShieldCheck, AlertTriangle, Sparkles, GraduationCap, CalendarClock } from "lucide-react";
import { useI18n } from "./Providers";
import { chatStream, draftApi, eligibilityApi, getProfile, getSaved, toggleSavedApi, type ChatResult, type Source } from "@/lib/api";
import type { Opp } from "@/lib/seed";
import { oppTitle } from "@/lib/seed";
import OppCard from "./OppCard";

export interface Msg { role: "user" | "ai"; text: string; sources?: Source[]; cards?: Opp[]; grounded?: boolean; streaming?: boolean }

function CiteChip({ n, source }: { n: number; source?: Source }) {
  const { lang, t } = useI18n();
  if (!source) return <sup className="text-gold-dark dark:text-gold font-bold">[{n}]</sup>;
  return (
    <span className="relative group/cite inline-block align-super mx-0.5">
      <a href={source.source_url} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-md bg-gold text-navy text-[11px] font-extrabold hover:scale-110 transition cursor-pointer shadow-gold">
        {source.n}
      </a>
      <span className="pointer-events-none absolute z-30 bottom-full mb-2 start-1/2 -translate-x-1/2 w-64 opacity-0 group-hover/cite:opacity-100 group-focus-within/cite:opacity-100 transition duration-200 translate-y-1 group-hover/cite:translate-y-0">
        <span className="block rounded-2xl bg-navy text-cream p-3.5 shadow-soft text-start">
          <span className="block font-bold text-sm leading-snug">{source.title}</span>
          {source.provider && <span className="block text-xs text-cream/60 mt-0.5">{source.provider}</span>}
          {source.excerpt && <span className="block text-xs text-cream/75 mt-2 leading-relaxed line-clamp-3">{source.excerpt}</span>}
          <span className="flex items-center gap-1 mt-2 text-[11px] text-gold">
            <ShieldCheck className="w-3.5 h-3.5" /> {t.demo.lastVerified}: {source.last_verified || "—"}
            {source.stale && <span className="text-amberw inline-flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" />{t.demo.stale}</span>}
          </span>
          <span className="block mt-1.5 text-xs font-bold text-teal truncate">{t.demo.verify} ↗</span>
        </span>
      </span>
    </span>
  );
}

/** Render AI text: **bold** segments and [n] citations become chips. */
export function RichText({ text, sources }: { text: string; sources?: Source[] }) {
  const byN = new Map((sources || []).map((s) => [s.n, s]));
  const parts: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[\d+\])/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={k++}>{text.slice(last, m.index)}</span>);
    const tok = m[1];
    if (tok.startsWith("**")) parts.push(<strong key={k++} className="text-navy dark:text-cream">{tok.slice(2, -2)}</strong>);
    else { const n = parseInt(tok.slice(1, -1), 10); parts.push(<CiteChip key={k++} n={n} source={byN.get(n)} />); }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(<span key={k++}>{text.slice(last)}</span>);
  return <span className="whitespace-pre-wrap leading-[1.9]">{parts}</span>;
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5 py-1" aria-label="typing">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="w-2 h-2 rounded-full bg-gold" animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </span>
  );
}

interface Props {
  messages: Msg[]; onMessages: (m: Msg[]) => void;
  onSources?: (s: Source[]) => void;
  compact?: boolean; showFilters?: boolean;
  onOpenOpp?: (o: Opp) => void;
}

export default function ChatBox({ messages, onMessages, onSources, compact, showFilters, onOpenOpp }: Props) {
  const { lang, t } = useI18n();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [filters, setFilters] = useState({ country: "", level: "", field: "" });
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { setSavedIds(getSaved()); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  const patchLast = (updater: (m: Msg) => Msg) => {
    onMessages([...messagesRef.current.slice(0, -1), updater(messagesRef.current[messagesRef.current.length - 1])]);
    messagesRef.current = [...messagesRef.current.slice(0, -1), updater(messagesRef.current[messagesRef.current.length - 1])];
  };
  const messagesRef = useRef<Msg[]>(messages);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  async function send(raw?: string) {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput(""); setBusy(true);
    const withUser: Msg[] = [...messagesRef.current, { role: "user", text }, { role: "ai", text: "", streaming: true }];
    messagesRef.current = withUser; onMessages(withUser);
    let acc = "";
    const meta: ChatResult = await chatStream(text, lang, (tok) => {
      acc += tok;
      const cur = [...messagesRef.current]; cur[cur.length - 1] = { ...cur[cur.length - 1], text: acc };
      messagesRef.current = cur; onMessages(cur);
    }, filters as any);
    const done: Msg[] = [...messagesRef.current];
    done[done.length - 1] = { role: "ai", text: meta.answer || acc, sources: meta.sources, cards: meta.cards, grounded: meta.grounded, streaming: false };
    messagesRef.current = done; onMessages(done);
    onSources?.(meta.sources || []);
    setBusy(false);
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  async function quickDraft() {
    if (busy) return;
    const topCard = [...messagesRef.current].reverse().find((m) => m.cards?.length)?.cards?.[0];
    setBusy(true);
    const profile = getProfile();
    const withUser: Msg[] = [...messagesRef.current, { role: "user", text: t.demo.draft + (topCard ? ` — ${oppTitle(topCard, lang)}` : "") }];
    messagesRef.current = withUser; onMessages(withUser);
    const res: any = await draftApi("motivation", profile, topCard?.id, lang);
    const text = res?.draft || (lang === "ar" ? "تعذّر إنشاء المسودة الآن — تحقق من اتصال الخادم." : "Could not draft right now — check the API connection.");
    const done: Msg[] = [...messagesRef.current, { role: "ai", text, cards: topCard ? [topCard] : [], grounded: !!topCard }];
    messagesRef.current = done; onMessages(done); setBusy(false);
  }

  async function quickEligibility() {
    if (busy) return;
    const topCard = [...messagesRef.current].reverse().find((m) => m.cards?.length)?.cards?.[0];
    setBusy(true);
    const profile = getProfile();
    const withUser: Msg[] = [...messagesRef.current, { role: "user", text: t.demo.eligibility }];
    messagesRef.current = withUser; onMessages(withUser);
    const res: any = await eligibilityApi(profile, topCard?.id);
    let text: string;
    if (!res) text = lang === "ar" ? "اختر منحة أولًا من نتائج المحادثة أو صفحة الفرص، ثم أكمل ملفك الأكاديمي." : "Pick a scholarship from the chat results or the opportunities page first, and complete your academic profile.";
    else {
      const checks = (res.checks || []).map((c: any) => `${c.ok ? "✓" : "✗"} ${lang === "ar" ? c.ar : c.en}${c.detail ? ` — ${c.detail}` : ""}`).join("\n");
      text = `${lang === "ar" ? "نتيجة فحص الأهلية" : "Eligibility result"} — ${res.opportunity ? oppTitle(res.opportunity, lang) : ""}\n${lang === "ar" ? "التوافق" : "Match"}: ${res.score_pct}%\n${checks}\n${lang === "ar" ? "تذكير: تحقق من الشروط على المصدر الرسمي قبل التقديم." : "Reminder: confirm requirements at the official source before applying."}`;
    }
    const done: Msg[] = [...messagesRef.current, { role: "ai", text, cards: res?.opportunity ? [res.opportunity] : topCard ? [topCard] : [], grounded: !!res }];
    messagesRef.current = done; onMessages(done); setBusy(false);
  }

  const copyMsg = async (text: string, idx: number) => {
    try { await navigator.clipboard.writeText(text); } catch {}
    setCopiedIdx(idx); setTimeout(() => setCopiedIdx(null), 1600);
  };
  const toggleSave = async (id: string) => { const ids = await toggleSavedApi(id); setSavedIds(ids); };

  return (
    <div className={`flex flex-col ${compact ? "h-[520px]" : "h-full min-h-[480px]"}`}>
      {/* status bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-navy/8 dark:border-white/10 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-navy/70 dark:text-cream/70">
          <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute h-full w-full rounded-full bg-success opacity-60" /><span className="relative rounded-full h-2.5 w-2.5 bg-success" /></span>
          {t.demo.online}
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 text-navy/45 dark:text-cream/45"><GraduationCap className="w-4 h-4 text-gold" /> RAG · [n] citations</span>
      </div>

      {showFilters && (
        <div className="no-print flex flex-wrap gap-2 px-4 py-3 border-b border-navy/8 dark:border-white/10 bg-cream/60 dark:bg-navy-900/60">
          <select value={filters.country} onChange={(e) => setFilters({ ...filters, country: e.target.value })} className="text-sm rounded-full border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-800 px-3 py-1.5" aria-label={t.chatFull.country}>
            <option value="">{t.chatFull.country}: {t.chatFull.all}</option>
            {["المملكة المتحدة", "الولايات المتحدة", "ألمانيا", "تركيا", "فرنسا", "اليابان", "السعودية", "الإمارات", "قطر", "الصين", "كندا"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={filters.level} onChange={(e) => setFilters({ ...filters, level: e.target.value })} className="text-sm rounded-full border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-800 px-3 py-1.5" aria-label={t.chatFull.level}>
            <option value="">{t.chatFull.level}: {t.chatFull.all}</option><option value="BSc">{t.chatFull.bsc}</option><option value="MSc">{t.chatFull.msc}</option><option value="PhD">{t.chatFull.phd}</option>
          </select>
          <select value={filters.field} onChange={(e) => setFilters({ ...filters, field: e.target.value })} className="text-sm rounded-full border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-800 px-3 py-1.5" aria-label={t.chatFull.field}>
            <option value="">{t.chatFull.field}: {t.chatFull.all}</option>
            {["Engineering", "Medicine", "Science", "Data", "General", "Research", "Public Policy"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}

      {/* messages */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-4" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <Sparkles className="w-10 h-10 mx-auto text-gold" />
            <p className="mt-3 text-navy/60 dark:text-cream/60 max-w-md mx-auto leading-relaxed">{compact ? t.demo.sub.split(".")[0] + "." : t.demo.sub}</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}
              className={`flex ${m.role === "user" ? "justify-start flex-row-reverse" : "justify-start"}`}>
              <div className={`max-w-[88%] sm:max-w-[80%] ${m.role === "user" ? "" : "w-full sm:w-auto"}`}>
                <div className={`rounded-3xl px-4 py-3 text-[15px] shadow-card ${m.role === "user"
                  ? "bg-navy text-cream rounded-se-md dark:bg-gold dark:text-navy"
                  : "bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 text-navy/85 dark:text-cream/85 rounded-ss-md"}`}>
                  {m.role === "ai" && m.streaming && !m.text ? <TypingDots /> : (
                    <>
                      <span className={m.streaming ? "caret" : ""}><RichText text={m.text} sources={m.sources} /></span>
                      {m.streaming && <TypingDots />}
                    </>
                  )}
                  {m.role === "ai" && !m.streaming && m.text && (
                    <span className="flex items-center gap-2 mt-3 pt-2 border-t border-navy/8 dark:border-white/10 no-print">
                      <button onClick={() => copyMsg(m.text, i)} className="inline-flex items-center gap-1 text-xs font-semibold text-navy/55 dark:text-cream/55 hover:text-gold-dark dark:hover:text-gold" aria-label={t.demo.copy}>
                        {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}{copiedIdx === i ? t.demo.copied : t.demo.copy}
                      </button>
                      {m.grounded && <span className="text-[11px] inline-flex items-center gap-1 text-success font-semibold"><ShieldCheck className="w-3.5 h-3.5" />{lang === "ar" ? "موثّق بالمصادر" : "Source-grounded"}</span>}
                    </span>
                  )}
                </div>
                {m.role === "ai" && m.cards && m.cards.length > 0 && (
                  <div className="grid gap-3 mt-3 sm:grid-cols-2">
                    {m.cards.slice(0, 4).map((c, ci) => (
                      <motion.div key={c.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 * ci }}>
                        <OppCard opp={c} onOpen={onOpenOpp} />
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      {/* suggestions + quick tools */}
      <div className="no-print px-3 sm:px-4 pb-2 flex flex-wrap gap-2">
        {(t.demo.suggestions as string[]).slice(0, compact ? 3 : 4).map((s) => (
          <button key={s} onClick={() => send(s)} disabled={busy}
            className="text-xs sm:text-[13px] px-3 py-1.5 rounded-full border border-gold/50 text-gold-dark dark:text-gold hover:bg-gold hover:text-navy transition disabled:opacity-40 font-medium bg-white/50 dark:bg-navy-900/50">
            {s}
          </button>
        ))}
        <button onClick={quickDraft} disabled={busy} className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] px-3 py-1.5 rounded-full bg-teal/15 text-teal-dark dark:text-teal font-bold hover:bg-teal hover:text-white transition disabled:opacity-40"><FileText className="w-3.5 h-3.5" />{t.demo.draft}</button>
        <button onClick={quickEligibility} disabled={busy} className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] px-3 py-1.5 rounded-full bg-success/15 text-success font-bold hover:bg-success hover:text-white transition disabled:opacity-40"><ClipboardCheck className="w-3.5 h-3.5" />{t.demo.eligibility}</button>
      </div>

      {/* input */}
      <form className="no-print p-3 sm:p-4 pt-1" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <div className="flex items-end gap-2 rounded-3xl border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-900 shadow-card focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/30 transition p-1.5">
          <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} rows={1}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={t.demo.placeholder} aria-label={t.demo.placeholder}
            className="flex-1 bg-transparent resize-none outline-none px-3 py-2.5 text-[15px] max-h-32 placeholder:text-navy/40 dark:placeholder:text-cream/40" />
          <motion.button whileTap={{ scale: .9 }} type="submit" disabled={busy || !input.trim()} aria-label={t.demo.send}
            className="shrink-0 inline-flex items-center gap-1.5 bg-gold text-navy font-bold px-4 py-2.5 rounded-2xl shadow-gold disabled:opacity-40 hover:bg-gold-light transition">
            <Send className="w-4 h-4 rtl:-scale-x-100" /><span className="hidden sm:inline">{t.demo.send}</span>
          </motion.button>
        </div>
        <p className="mt-2 text-[11px] text-navy/40 dark:text-cream/40 text-center">
          {lang === "ar" ? "الإجابات من قاعدة المعرفة الموثّقة فقط — تحقق دائمًا من المصدر الرسمي قبل التقديم." : "Answers come only from the verified knowledge base — always confirm at the official source before applying."}
        </p>
      </form>
    </div>
  );
}

export function SourcePanel({ sources }: { sources: Source[] }) {
  const { t } = useI18n();
  if (!sources.length) return <p className="text-sm text-navy/55 dark:text-cream/55 leading-relaxed">{t.chatFull.noSources}</p>;
  return (
    <div className="space-y-3">
      {sources.map((s) => (
        <motion.a key={s.n} href={s.source_url} target="_blank" rel="noopener noreferrer" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }}
          className="block rounded-2xl border border-navy/10 dark:border-white/10 bg-white dark:bg-navy-900 p-3.5 hover:border-gold transition group">
          <span className="flex items-start gap-2.5">
            <span className="shrink-0 inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-lg bg-gold text-navy text-xs font-extrabold">{s.n}</span>
            <span className="min-w-0">
              <span className="block font-bold text-sm leading-snug text-navy dark:text-cream">{s.title}</span>
              {s.excerpt && <span className="block text-xs text-navy/60 dark:text-cream/60 mt-1 leading-relaxed line-clamp-3">{s.excerpt}</span>}
              <span className="block mt-1.5 text-[11px] text-navy/45 dark:text-cream/45">
                <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-success" />{t.demo.lastVerified}: {s.last_verified || "—"}</span>
                {s.deadline && <span className="inline-flex items-center gap-1 ms-2"><CalendarClock className="w-3.5 h-3.5 text-gold-dark" />{s.deadline}</span>}
                {s.stale && <span className="flex items-center gap-1 mt-1 text-amberw font-semibold"><AlertTriangle className="w-3.5 h-3.5" />{t.demo.stale}</span>}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-gold-dark dark:text-gold group-hover:gap-2 transition-all">{t.demo.verify}<ExternalLink className="w-3.5 h-3.5" /></span>
            </span>
          </span>
        </motion.a>
      ))}
    </div>
  );
}
