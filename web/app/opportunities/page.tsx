"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Bookmark, X } from "lucide-react";
import { fetchOpportunities, getSaved } from "@/lib/api";
import { SEED_OPPS, type Opp } from "@/lib/seed";
import OppCard from "@/components/OppCard";
import { useI18n } from "@/components/Providers";
import { Reveal } from "@/components/ui";

const COUNTRIES = Array.from(new Set(SEED_OPPS.map((o) => o.country)));
const FIELDS = ["Engineering", "Medicine", "Science", "Data", "General", "Research", "Public Policy", "Business", "Law", "Humanities"];

export default function OpportunitiesPage() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<Opp[]>(SEED_OPPS);
  const [q, setQ] = useState(""); const [country, setCountry] = useState("");
  const [level, setLevel] = useState(""); const [field, setField] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [detail, setDetail] = useState<Opp | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { setSaved(getSaved()); const iv = setInterval(() => setSaved(getSaved()), 1200); return () => clearInterval(iv); }, []);
  useEffect(() => {
    let alive = true; setLoading(true);
    fetchOpportunities({ q, country, level, field }).then((d) => { if (alive) { setItems(d); setLoading(false); } });
    return () => { alive = false; };
  }, [q, country, level, field]);

  const shown = useMemo(() => savedOnly ? items.filter((o) => saved.includes(o.id)) : items, [items, savedOnly, saved]);
  const selCls = "rounded-full border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-900 px-4 py-2.5 text-sm font-semibold outline-none focus:border-gold";

  return (
    <div className="pt-[72px] min-h-screen relative">
      <div className="absolute inset-0 pattern opacity-30 dark:opacity-15 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <Reveal>
          <h1 className="text-4xl font-extrabold text-navy dark:text-cream">{t.opps.title}</h1>
          <p className="mt-3 text-navy/65 dark:text-cream/65 leading-relaxed max-w-2xl">{t.opps.sub}</p>
        </Reveal>

        <div className="mt-8 flex flex-col lg:flex-row gap-3 lg:items-center">
          <label className="flex-1 flex items-center gap-2 rounded-full border border-navy/15 dark:border-white/15 bg-white dark:bg-navy-900 px-4 py-2.5 focus-within:border-gold shadow-card">
            <Search className="w-5 h-5 text-gold shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.opps.search} className="flex-1 bg-transparent outline-none text-[15px]" aria-label={t.opps.search} />
            {q && <button onClick={() => setQ("")} aria-label="clear"><X className="w-4 h-4" /></button>}
          </label>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className={selCls} aria-label={t.chatFull.country}>
            <option value="">{t.chatFull.country}: {t.chatFull.all}</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className={selCls} aria-label={t.chatFull.level}>
            <option value="">{t.chatFull.level}: {t.chatFull.all}</option>
            <option value="BSc">{t.chatFull.bsc}</option><option value="MSc">{t.chatFull.msc}</option><option value="PhD">{t.chatFull.phd}</option>
          </select>
          <select value={field} onChange={(e) => setField(e.target.value)} className={selCls} aria-label={t.chatFull.field}>
            <option value="">{t.chatFull.field}: {t.chatFull.all}</option>
            {FIELDS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={() => setSavedOnly(!savedOnly)} aria-pressed={savedOnly}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold border transition ${savedOnly ? "bg-gold text-navy border-gold" : "border-navy/15 dark:border-white/15 bg-white dark:bg-navy-900"}`}>
            <Bookmark className={`w-4 h-4 ${savedOnly ? "fill-current" : ""}`} />{t.opps.savedOnly} ({saved.length})
          </button>
        </div>
        <p className="mt-4 text-sm text-navy/50 dark:text-cream/50">{loading ? "…" : `${shown.length} ${t.opps.results}`}</p>

        {shown.length === 0 ? (
          <div className="mt-14 text-center rounded-3xl border border-dashed border-navy/20 dark:border-white/20 p-12 text-navy/55 dark:text-cream/55">{t.opps.noResults}</div>
        ) : (
          <motion.div layout className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {shown.map((o) => <OppCard key={o.id} opp={o} onOpen={setDetail} />)}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {detail && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-navy-950/60 backdrop-blur-sm grid place-items-center p-4" onClick={() => setDetail(null)}>
            <motion.div initial={{ scale: .92, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[85vh] overflow-y-auto">
              <OppCard opp={detail} />
              <div className="mt-3 rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 p-5 shadow-card">
                <p className="text-navy/70 dark:text-cream/70 leading-relaxed">{lang === "ar" ? detail.description_ar : detail.description_en}</p>
                <h4 className="font-extrabold text-navy dark:text-cream mt-4 mb-2">{lang === "ar" ? "شروط الأهلية" : "Eligibility"}</h4>
                <p className="text-navy/70 dark:text-cream/70 leading-relaxed">{lang === "ar" ? detail.eligibility_ar : detail.eligibility_en}</p>
                {detail.gpa_min !== undefined && <p className="mt-3 text-sm font-bold text-gold-dark dark:text-gold">{lang === "ar" ? "الحد الأدنى التقريبي للمعدل" : "Approx. minimum GPA"}: {detail.gpa_min} / 4</p>}
                <a href={detail.source_url} target="_blank" rel="noopener noreferrer" className="mt-5 block text-center bg-gold text-navy font-extrabold py-3 rounded-2xl shadow-gold">{t.opps.source} ↗</a>
                <button onClick={() => setDetail(null)} className="mt-2.5 w-full py-2.5 font-bold text-navy/60 dark:text-cream/60">{lang === "ar" ? "إغلاق" : "Close"}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
