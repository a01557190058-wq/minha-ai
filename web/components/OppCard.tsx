"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, ExternalLink, CalendarClock, ShieldCheck, AlertTriangle } from "lucide-react";
import type { Opp } from "@/lib/seed";
import { FLAGS, daysLeft, oppTitle, oppFunding } from "@/lib/seed";
import { getSaved, toggleSavedApi } from "@/lib/api";
import { useI18n } from "./Providers";

export function isSavedInit(id: string) { try { return getSaved().includes(id); } catch { return false; } }

export default function OppCard({ opp, onOpen }: { opp: Opp; onOpen?: (o: Opp) => void }) {
  const { lang, t } = useI18n();
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSaved(getSaved().includes(opp.id)); }, [opp.id]);
  const dl = daysLeft(opp.deadline);
  const flag = FLAGS[opp.country_en] || "🌍";
  const save = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ids = await toggleSavedApi(opp.id);
    setSaved(ids.includes(opp.id));
  };
  return (
    <motion.article layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .96 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      onClick={() => onOpen?.(opp)}
      className="group relative rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-5 card-hover cursor-pointer overflow-hidden">
      <span className="absolute top-0 inset-x-0 h-1 bg-gradient-to-l from-gold via-gold-light to-teal opacity-0 group-hover:opacity-100 transition" />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl shrink-0" aria-hidden>{flag}</span>
          <div className="min-w-0">
            <h3 className="font-bold text-navy dark:text-cream leading-snug truncate">{oppTitle(opp, lang)}</h3>
            <p className="text-xs text-navy/55 dark:text-cream/55 truncate">{opp.provider}</p>
          </div>
        </div>
        <button onClick={save} aria-label={t.demo.save} aria-pressed={saved}
          className={`shrink-0 p-2 rounded-full transition ${saved ? "bg-gold text-navy" : "bg-navy/5 dark:bg-white/10 text-navy/60 dark:text-cream/60 hover:bg-gold/30"}`}>
          <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      <p className="mt-3 text-sm text-navy/70 dark:text-cream/70 leading-relaxed line-clamp-2">
        {lang === "ar" ? opp.description_ar : opp.description_en}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(opp.level || []).map((l) => <span key={l} className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal/15 text-teal-dark dark:text-teal">{l}</span>)}
        {(opp.field || []).slice(0, 3).map((f) => <span key={f} className="text-[11px] px-2 py-0.5 rounded-full bg-navy/5 dark:bg-white/10 text-navy/70 dark:text-cream/70">{f}</span>)}
        {opp.country && <span className="text-[11px] px-2 py-0.5 rounded-full bg-gold/15 text-gold-dark dark:text-gold">{lang === "ar" ? opp.country : opp.country_en}</span>}
      </div>

      <div className="mt-4 pt-3 border-t border-navy/8 dark:border-white/10 flex items-center justify-between gap-2 text-[13px]">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${dl === null ? "text-navy/50" : dl < 0 ? "text-red-600" : dl < 45 ? "text-amberw" : "text-success"}`}>
          <CalendarClock className="w-4 h-4" />
          {dl !== null && dl < 0 ? t.opps.passed : `${opp.deadline} · ${dl} ${t.opps.daysLeft}`}
        </span>
        <span className="text-navy/60 dark:text-cream/60 truncate max-w-[45%] text-end" title={oppFunding(opp, lang)}>{oppFunding(opp, lang)}</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-navy/45 dark:text-cream/45">
        <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-success" />{t.demo.lastVerified}: {opp.last_verified}</span>
        {opp.placeholder && <span className="inline-flex items-center gap-1 text-amberw font-semibold"><AlertTriangle className="w-3.5 h-3.5" />{lang === "ar" ? "تحقق قبل الإطلاق" : "Verify before launch"}</span>}
      </div>

      <a href={opp.source_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-gold-dark dark:text-gold hover:gap-2.5 transition-all">
        {t.opps.source} <ExternalLink className="w-4 h-4" />
      </a>
    </motion.article>
  );
}
