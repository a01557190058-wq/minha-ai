"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Printer, PanelRight, MessageSquareText, X } from "lucide-react";
import ChatBox, { SourcePanel, type Msg } from "@/components/Chat";
import type { Source } from "@/lib/api";
import { useI18n } from "@/components/Providers";
import { SEED_OPPS, type Opp } from "@/lib/seed";
import OppCard from "@/components/OppCard";

interface Conv { id: string; title: string; messages: Msg[]; sources: Source[]; updated: number }
const LS_KEY = "minha_chats_v1";

function load(): Conv[] {
  try { const raw = JSON.parse(localStorage.getItem(LS_KEY) || "[]"); return Array.isArray(raw) ? raw : []; } catch { return []; }
}

export default function ChatPage() {
  const { t, lang } = useI18n();
  const [convs, setConvs] = useState<Conv[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [sources, setSources] = useState<Source[]>([]);
  const [showSources, setShowSources] = useState(true);
  const [detail, setDetail] = useState<Opp | null>(null);

  useEffect(() => {
    const loaded = load();
    if (loaded.length) { setConvs(loaded); setActiveId(loaded[0].id); setSources(loaded[0].sources || []); }
    else {
      const c: Conv = { id: "c1", title: lang === "ar" ? "محادثة جديدة" : "New chat", messages: [], sources: [], updated: Date.now() };
      setConvs([c]); setActiveId(c.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(convs.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m, streaming: false })) })))); } catch {}
  }, [convs]);

  const active = convs.find((c) => c.id === activeId) || convs[0];

  const setMessages = (msgs: Msg[]) => {
    if (!active) return;
    const title = msgs.find((m) => m.role === "user")?.text.slice(0, 42) || active.title;
    setConvs((prev) => prev.map((c) => (c.id === active.id ? { ...c, messages: msgs, title, updated: Date.now() } : c)));
  };
  const onSources = (s: Source[]) => {
    setSources(s);
    if (active) setConvs((prev) => prev.map((c) => (c.id === active.id ? { ...c, sources: s } : c)));
  };
  const newChat = () => {
    const c: Conv = { id: "c" + Date.now(), title: lang === "ar" ? "محادثة جديدة" : "New chat", messages: [], sources: [], updated: Date.now() };
    setConvs((p) => [c, ...p]); setActiveId(c.id); setSources([]);
  };
  const delChat = (id: string) => {
    const rest = convs.filter((c) => c.id !== id);
    if (!rest.length) { const c: Conv = { id: "c1", title: lang === "ar" ? "محادثة جديدة" : "New chat", messages: [], sources: [], updated: Date.now() }; setConvs([c]); setActiveId(c.id); setSources([]); return; }
    setConvs(rest); if (id === activeId) { setActiveId(rest[0].id); setSources(rest[0].sources || []); }
  };
  const deadlines = useMemo(() => [...SEED_OPPS].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 3), []);

  if (!active) return <div className="pt-32 text-center text-navy/50">…</div>;

  return (
    <div className="pt-[72px] min-h-screen bg-cream dark:bg-navy-950">
      <div className="max-w-[1600px] mx-auto grid lg:grid-cols-[280px_1fr_340px] min-h-[calc(100vh-72px)]">
        {/* history sidebar */}
        <aside className="no-print border-e border-navy/10 dark:border-white/10 bg-white/60 dark:bg-navy-900/50 p-4 flex flex-col gap-3 max-lg:hidden">
          <button onClick={newChat} className="inline-flex items-center justify-center gap-2 bg-navy dark:bg-gold text-cream dark:text-navy font-bold py-3 rounded-2xl hover:scale-[1.02] transition">
            <Plus className="w-5 h-5" />{t.chatFull.newChat}
          </button>
          <div className="flex-1 overflow-y-auto space-y-2">
            {convs.map((c) => (
              <div key={c.id} className={`group flex items-center gap-2 rounded-2xl px-3.5 py-3 cursor-pointer border transition ${c.id === active.id ? "bg-gold/15 border-gold/50" : "border-transparent hover:bg-navy/5 dark:hover:bg-white/5"}`}
                onClick={() => { setActiveId(c.id); setSources(c.sources || []); }}>
                <MessageSquareText className="w-4 h-4 shrink-0 text-gold-dark dark:text-gold" />
                <span className="flex-1 truncate text-sm font-semibold text-navy dark:text-cream">{c.title}</span>
                <button onClick={(e) => { e.stopPropagation(); delChat(c.id); }} aria-label="delete" className="opacity-0 group-hover:opacity-100 text-red-500 hover:scale-110 transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
          <div className="rounded-2xl bg-navy text-cream p-4 pattern-dark">
            <p className="font-bold text-gold text-sm mb-2.5">{lang === "ar" ? "أقرب المواعيد النهائية" : "Nearest deadlines"}</p>
            <ul className="space-y-2 text-sm">
              {deadlines.map((d) => (
                <li key={d.id} className="flex justify-between gap-2"><span className="truncate text-cream/85">{lang === "ar" ? d.title_ar : d.title_en}</span><span dir="ltr" className="text-gold font-bold shrink-0">{d.deadline.slice(5)}</span></li>
              ))}
            </ul>
          </div>
        </aside>

        {/* main chat */}
        <section className="flex flex-col min-w-0 bg-white/40 dark:bg-navy-950/60">
          <div className="no-print flex items-center justify-between gap-2 px-4 py-3 border-b border-navy/10 dark:border-white/10">
            <h1 className="font-extrabold text-lg text-navy dark:text-cream flex items-center gap-2">
              <button onClick={newChat} className="lg:hidden p-1.5 rounded-full bg-gold text-navy" aria-label={t.chatFull.newChat}><Plus className="w-4 h-4" /></button>
              {t.chatFull.title}
            </h1>
            <div className="flex items-center gap-2">
              <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 text-sm font-bold px-3.5 py-2 rounded-full border border-navy/15 dark:border-white/15 hover:border-gold transition"><Printer className="w-4 h-4" /><span className="hidden sm:inline">{t.chatFull.exportPdf}</span></button>
              <button onClick={() => setShowSources(!showSources)} className="inline-flex items-center gap-1.5 text-sm font-bold px-3.5 py-2 rounded-full border border-navy/15 dark:border-white/15 hover:border-gold transition"><PanelRight className="w-4 h-4" /><span className="hidden sm:inline">{t.chatFull.sourcesPanel}</span></button>
            </div>
          </div>
          <div className="flex-1 flex flex-col min-h-0">
            <ChatBox key={active.id} messages={active.messages} onMessages={setMessages} onSources={onSources} showFilters onOpenOpp={setDetail} />
          </div>
        </section>

        {/* sources panel */}
        <AnimatePresence>
          {showSources && (
            <motion.aside initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
              className="no-print border-s border-navy/10 dark:border-white/10 bg-white/60 dark:bg-navy-900/50 p-4 overflow-y-auto max-lg:hidden">
              <h2 className="font-extrabold text-navy dark:text-cream mb-1">{t.chatFull.sourcesPanel}</h2>
              <p className="text-xs text-navy/45 dark:text-cream/45 mb-4">RAG · BM25 + vectors + rerank</p>
              <SourcePanel sources={sources} />
            </motion.aside>
          )}
        </AnimatePresence>
        {/* mobile sources drawer */}
        <AnimatePresence>
          {showSources && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="lg:hidden fixed inset-x-0 bottom-0 z-40 max-h-[55vh] overflow-y-auto bg-white dark:bg-navy-900 border-t-2 border-gold rounded-t-3xl p-4 shadow-soft no-print">
              <div className="flex items-center justify-between mb-3"><h2 className="font-extrabold text-navy dark:text-cream">{t.chatFull.sourcesPanel}</h2>
                <button onClick={() => setShowSources(false)} aria-label="close"><X /></button></div>
              <SourcePanel sources={sources} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* opp detail modal */}
      <AnimatePresence>
        {detail && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-navy-950/60 backdrop-blur-sm grid place-items-center p-4" onClick={() => setDetail(null)}>
            <motion.div initial={{ scale: .92, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[85vh] overflow-y-auto">
              <OppCard opp={detail} />
              <div className="mt-3 rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 p-5 shadow-card">
                <h4 className="font-extrabold text-navy dark:text-cream mb-2">{lang === "ar" ? "شروط الأهلية" : "Eligibility"}</h4>
                <p className="text-navy/70 dark:text-cream/70 leading-relaxed">{lang === "ar" ? detail.eligibility_ar : detail.eligibility_en}</p>
                <button onClick={() => setDetail(null)} className="mt-4 w-full bg-gold text-navy font-bold py-2.5 rounded-2xl">{lang === "ar" ? "إغلاق" : "Close"}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
