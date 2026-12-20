"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Upload, RefreshCw, MessageSquare, CircleHelp, Users, Bookmark, ShieldCheck } from "lucide-react";
import { useI18n } from "@/components/Providers";
import { Reveal } from "@/components/ui";
import { BRAND } from "@/lib/brand";

export default function AdminPage() {
  const { t, lang } = useI18n();
  const [token, setToken] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [unanswered, setUnanswered] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState("");
  const [log, setLog] = useState<string[]>([]);

  const hdrs = () => ({ ...(token ? { "x-admin-token": token } : {}) });
  const load = async () => {
    try {
      const [a, u] = await Promise.all([
        fetch(`${BRAND.apiUrl}/api/admin/analytics`, { headers: hdrs(), signal: AbortSignal.timeout(8000) }).then((r) => r.json()),
        fetch(`${BRAND.apiUrl}/api/admin/unanswered`, { headers: hdrs(), signal: AbortSignal.timeout(8000) }).then((r) => r.json()),
      ]);
      if (a && !a.detail) setStats(a);
      if (u?.items) setUnanswered(u.items);
    } catch {}
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  const say = (s: string) => setLog((l) => [s, ...l].slice(0, 6));
  const reindex = async () => {
    setBusy("reindex");
    try {
      const r = await fetch(`${BRAND.apiUrl}/api/admin/reindex`, { method: "POST", headers: hdrs(), signal: AbortSignal.timeout(20000) });
      const d = await r.json(); say(JSON.stringify(d));
    } catch { say(lang === "ar" ? "تعذّر الاتصال بالخادم" : "API unreachable"); }
    setBusy(""); load();
  };
  const upload = async () => {
    if (!file) return; setBusy("upload");
    const fd = new FormData(); fd.append("file", file); fd.append("title", title || file.name);
    try {
      const r = await fetch(`${BRAND.apiUrl}/api/admin/upload`, { method: "POST", headers: hdrs(), body: fd, signal: AbortSignal.timeout(30000) });
      const d = await r.json(); say(JSON.stringify(d));
    } catch { say(lang === "ar" ? "تعذّر الرفع — تحقق من الخادم" : "Upload failed — check the API"); }
    setBusy(""); load();
  };

  const cards = [
    { icon: MessageSquare, label: t.admin.questions, v: stats?.questions ?? "—" },
    { icon: CircleHelp, label: t.admin.unanswered, v: stats?.unanswered ?? "—" },
    { icon: Users, label: t.admin.users, v: stats?.users ?? "—" },
    { icon: Bookmark, label: t.admin.saved, v: stats?.saved ?? "—" },
    { icon: ShieldCheck, label: t.admin.hitRate, v: stats?.hit_rate_pct != null ? `${stats.hit_rate_pct}%` : "—" },
  ];
  const top: any[] = stats?.top_questions || [];
  const maxTop = Math.max(1, ...top.map((x) => x.c || 1));
  const inp = "w-full rounded-2xl border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-900 px-4 py-3 outline-none focus:border-gold text-navy dark:text-cream";

  return (
    <div className="pt-[72px] min-h-screen relative">
      <div className="absolute inset-0 pattern opacity-30 dark:opacity-15 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Reveal>
          <h1 className="text-4xl font-extrabold text-navy dark:text-cream">{t.admin.title}</h1>
          <p className="mt-3 text-navy/65 dark:text-cream/65 max-w-2xl leading-relaxed">{t.admin.sub}</p>
        </Reveal>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl">
          <input className={inp} value={token} onChange={(e) => setToken(e.target.value)} placeholder={t.admin.token} dir="ltr" />
        </div>
        {!stats && <p className="mt-3 text-sm font-semibold text-amberw">{t.admin.noData} — {BRAND.apiUrl}</p>}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
          {cards.map((c, i) => (
            <motion.div key={c.label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}
              className="rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-5 text-center">
              <c.icon className="w-6 h-6 mx-auto text-gold" />
              <p className="text-3xl font-black text-navy dark:text-cream mt-2">{c.v}</p>
              <p className="text-xs text-navy/55 dark:text-cream/55 mt-1">{c.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mt-6 items-start">
          <Reveal>
            <div className="rounded-[2rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-7">
              <h2 className="font-extrabold text-navy dark:text-cream mb-4 flex items-center gap-2"><Upload className="w-5 h-5 text-gold" />{t.admin.upload}</h2>
              <input className={inp} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.admin.titlePh} />
              <input type="file" accept=".pdf,.csv,.json,.md,.txt" onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-3 w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-gold file:text-navy file:font-bold file:px-4 file:py-2 file:cursor-pointer" aria-label={t.admin.upload} />
              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={upload} disabled={!file || busy === "upload"} className="inline-flex items-center gap-2 bg-navy dark:bg-gold text-cream dark:text-navy font-extrabold px-5 py-3 rounded-2xl disabled:opacity-40 shadow-gold">
                  <Upload className="w-4 h-4" />{busy === "upload" ? "…" : t.admin.upload.split("(")[0]}
                </button>
                <button onClick={reindex} disabled={busy === "reindex"} className="inline-flex items-center gap-2 border-2 border-gold text-gold-dark dark:text-gold font-extrabold px-5 py-3 rounded-2xl disabled:opacity-40 hover:bg-gold/10">
                  <RefreshCw className={`w-4 h-4 ${busy === "reindex" ? "animate-spin" : ""}`} />{t.admin.reindex}
                </button>
              </div>
              {stats?.index && <p dir="ltr" className="mt-4 text-xs text-navy/45 dark:text-cream/45 text-start">index: {stats.index.chunks} chunks · {stats.index.docs} docs · {stats.index.embedding_model}</p>}
              {log.length > 0 && (
                <div dir="ltr" className="mt-4 rounded-2xl bg-navy text-cream/85 p-4 text-xs space-y-1 text-left overflow-x-auto">
                  {log.map((l, i) => <p key={i} className="whitespace-pre-wrap">{l}</p>)}
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={.1}>
            <div className="rounded-[2rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-7">
              <h2 className="font-extrabold text-navy dark:text-cream">{t.admin.topQ}</h2>
              <div className="mt-4 space-y-3">
                {top.length ? top.map((x, i) => (
                  <div key={i} dir="ltr" className="text-start">
                    <div className="flex justify-between text-[13px] mb-1"><span className="truncate text-navy/75 dark:text-cream/75 max-w-[78%]">{x.question}</span><span className="font-black text-gold-dark dark:text-gold shrink-0">×{x.c}</span></div>
                    <div className="h-2.5 rounded-full bg-navy/8 bg-navy/10 dark:bg-white/10 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${100 * (x.c || 1) / maxTop}%` }} transition={{ duration: .9, delay: i * .07 }} className="h-full bg-gradient-to-r from-teal to-gold rounded-full" />
                    </div>
                  </div>
                )) : <p className="text-sm text-navy/50 dark:text-cream/50">{t.admin.noData}</p>}
              </div>
              <h2 className="font-extrabold text-navy dark:text-cream mt-7 mb-3">{t.admin.unanswered}</h2>
              <ul className="space-y-2 max-h-56 overflow-y-auto">
                {unanswered.length ? unanswered.map((u: any, i: number) => (
                  <li key={i} className="rounded-2xl bg-amberw/10 border border-amberw/30 px-4 py-2.5 text-sm text-navy/80 dark:text-cream/80">{u.question}</li>
                )) : <li className="text-sm text-navy/50 dark:text-cream/50">{lang === "ar" ? "لا أسئلة مسجلة بعد" : "Nothing logged yet"}</li>}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
