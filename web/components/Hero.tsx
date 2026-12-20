"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ShieldCheck, ArrowLeft, ArrowRight, Sparkles, CalendarClock, GraduationCap } from "lucide-react";
import { useI18n } from "./Providers";
import { Counter, Magnetic } from "./ui";
import { SEED_OPPS } from "@/lib/seed";

/* ---------------------------------- scripted mock ---------------------------------- */
const SCRIPTS = {
  ar: [
    { q: "إيه منح الماجستير لهندسة بمعدل 3.5 في أوروبا؟",
      a: "وجدتُ منحًا موثّقة تناسبك: إيراسموس موندوس (ماجستير مشترك، ~1400€/شهر) [1]، ومنحة DAAD لألمانيا [2]. آخر موعد موثّق لإيراسموس: 2027-01-15 — تحقق من المصدر الرسمي.",
      chips: ["Erasmus Mundus · 2027-01-15", "DAAD · ألمانيا"] },
    { q: "شروط منحة الحكومة التركية؟",
      a: "المنحة التركية Türkiye Burslari شاملة (رسوم + راتب + سكن) [1]. الحد التقريبي: 70% للبكالوريوس، ولا تُشترط التركية عند التقديم. آخر موعد: 2027-02-20.",
      chips: ["Türkiye Burslari · شاملة كليًا"] },
    { q: "عايز دكتوراه في السعودية لطلبة العلوم",
      a: "زمالة جامعة الملك عبدالله KAUST ممولة بالكامل للماجستير والدكتوراه [1] وتطلب تفوقًا أكاديميًا (GPA ~3.2+) وإنجليزية قوية ورسالتي توصية.",
      chips: ["KAUST · دكتوراه ممولة بالكامل"] },
  ],
  en: [
    { q: "Engineering master's scholarships in Europe for a 3.5 GPA?",
      a: "Verified matches: Erasmus Mundus (joint master's, ~€1,400/month) [1] and DAAD for Germany [2]. Documented Erasmus deadline: 2027-01-15 — confirm at the official source.",
      chips: ["Erasmus Mundus · 2027-01-15", "DAAD · Germany"] },
    { q: "What are the Turkish government scholarship requirements?",
      a: "Türkiye Burslari is comprehensive (tuition + stipend + housing) [1]. Approx. 70%+ for Bachelor's; Turkish isn't required to apply. Deadline: 2027-02-20.",
      chips: ["Türkiye Burslari · fully funded"] },
    { q: "PhD in Saudi Arabia for science students?",
      a: "The KAUST Fellowship is fully funded for MSc/PhD [1], requiring strong academics (GPA ~3.2+), strong English, and two recommendation letters.",
      chips: ["KAUST · fully funded PhD"] },
  ],
} as const;

function MockChat() {
  const { lang } = useI18n();
  const scripts = SCRIPTS[lang];
  const [idx, setIdx] = useState(0);
  const [typedQ, setTypedQ] = useState("");
  const [answerWords, setAnswerWords] = useState<string[]>([]);
  const [showChips, setShowChips] = useState(false);
  const reduced = useRef(false);

  useEffect(() => { reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);

  useEffect(() => {
    const script = scripts[idx % scripts.length];
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) => new Promise<void>((r) => { const t = setTimeout(r, ms); timers.push(t); });
    (async () => {
      setTypedQ(""); setAnswerWords([]); setShowChips(false);
      if (reduced.current) { setTypedQ(script.q); setAnswerWords(script.a.split(" ")); setShowChips(true); return; }
      await wait(450); if (cancelled) return;
      for (let i = 1; i <= script.q.length; i++) { if (cancelled) return; setTypedQ(script.q.slice(0, i)); await wait(38); }
      await wait(420); if (cancelled) return;
      const words = script.a.split(" ");
      for (let i = 1; i <= words.length; i++) { if (cancelled) return; setAnswerWords(words.slice(0, i)); await wait(55); }
      setShowChips(true);
      await wait(3400); if (cancelled) return;
      setIdx((v) => v + 1);
    })();
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [idx, lang, scripts]);

  const answer = answerWords.join(" ");
  return (
    <div className="relative rounded-[1.75rem] bg-white dark:bg-navy-900 shadow-soft border border-navy/10 dark:border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-navy text-cream">
        <span className="flex items-center gap-2 text-sm font-bold"><Sparkles className="w-4 h-4 text-gold" />{lang === "ar" ? "مساعد منحة AI" : "Minha AI Assistant"}</span>
        <span className="flex items-center gap-1.5 text-[11px] text-cream/70"><span className="w-2 h-2 rounded-full bg-success animate-pulse" />{lang === "ar" ? "مصادر موثّقة" : "Verified sources"}</span>
      </div>
      <div className="p-4 sm:p-5 min-h-[230px]">
        <AnimatePresence mode="wait">
          <motion.div key={idx + lang} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex justify-start flex-row-reverse">
              <div className="bg-navy text-cream dark:bg-gold dark:text-navy rounded-3xl rounded-se-md px-4 py-2.5 text-[15px] max-w-[85%] shadow-card">
                <span className="caret">{typedQ}</span>
              </div>
            </div>
            {answer && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3.5 flex justify-start">
                <div className="bg-cream dark:bg-navy-800 border border-navy/10 dark:border-white/10 rounded-3xl rounded-ss-md px-4 py-3 text-[14.5px] leading-[1.9] text-navy/85 dark:text-cream/85 max-w-[92%]">
                  {answer.replace(/\[(\d+)\]/g, " [$1]")}
                  {answerWords.length < scripts[idx % scripts.length].a.split(" ").length && (
                    <span className="inline-flex gap-1 ms-2 align-middle">
                      {[0, 1, 2].map((i) => <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-gold" animate={{ y: [0, -4, 0] }} transition={{ duration: .8, repeat: Infinity, delay: i * .12 }} />)}
                    </span>
                  )}
                </div>
              </motion.div>
            )}
            <AnimatePresence>
              {showChips && scripts[idx % scripts.length].chips.map((c, i) => (
                <motion.span key={c} initial={{ opacity: 0, y: 12, scale: .85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                  transition={{ delay: i * .35, type: "spring", stiffness: 260, damping: 18 }}
                  className={`inline-flex items-center gap-1.5 mt-2.5 me-2 text-xs font-bold px-3 py-1.5 rounded-full ${i === 0 ? "bg-gold text-navy" : "bg-teal/15 text-teal-dark dark:text-teal"}`}>
                  <ShieldCheck className="w-3.5 h-3.5" />{c}
                </motion.span>
              ))}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 rounded-full border border-navy/15 dark:border-white/15 px-4 py-2.5 text-sm text-navy/40 dark:text-cream/40 bg-white dark:bg-navy-800">
          <span className="flex-1 truncate">{lang === "ar" ? "اسأل عن أي منحة أو بعثة…" : "Ask about any scholarship…"}</span>
          <span className="w-7 h-7 grid place-items-center rounded-full bg-gold text-navy font-bold text-sm">↑</span>
        </div>
      </div>
    </div>
  );
}

const FLOATERS = [
  { flag: "🇬🇧", ar: "تشفنينغ · بريطانيا", en: "Chevening · UK", d: "2027-11-03", cls: "top-[6%] -start-4 sm:-start-10", delay: "0s" },
  { flag: "🇩🇪", ar: "DAAD · ألمانيا", en: "DAAD · Germany", d: "2027-10-15", cls: "top-[38%] -end-4 sm:-end-12", delay: "1.2s" },
  { flag: "🇹🇷", ar: "المنحة التركية", en: "Türkiye Burslari", d: "2027-02-20", cls: "-bottom-5 start-[8%]", delay: "2s" },
];

export default function Hero() {
  const { lang, t } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ySlow = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const yFast = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

  const words = t.hero.titleA.split(" ");
  return (
    <section ref={ref} className="relative overflow-hidden pt-[72px]">
      <div className="absolute inset-0 pattern opacity-60 dark:opacity-40 pointer-events-none" />
      <div className="absolute -top-32 start-1/3 w-[520px] h-[520px] rounded-full bg-gold/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -end-32 w-[420px] h-[420px] rounded-full bg-teal/15 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 lg:pt-20 pb-16 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-sm font-bold text-gold-dark dark:text-gold shadow-card">
            <GraduationCap className="w-4 h-4" />{t.hero.badge}
          </motion.span>

          <h1 className="mt-6 text-[2.1rem] leading-[1.35] sm:text-5xl sm:leading-[1.3] font-bold text-navy dark:text-cream" aria-label={t.hero.titleA}>
            {words.map((w: string, i: number) => (
              <motion.span key={i} className="inline-block" initial={{ opacity: 0, y: 26, rotateX: 60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: .25 + i * 0.07, duration: .55, ease: [0.22, 1, 0.36, 1] }}>
                {w}{i < words.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
            <motion.span className="block mt-1 bg-gradient-to-l from-gold-dark via-gold to-teal bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 + words.length * 0.07 + .15, duration: .6 }}>
              {t.hero.titleB}
            </motion.span>
          </h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .9 }} className="mt-5 text-lg leading-relaxed text-navy/70 dark:text-cream/70 max-w-xl">
            {t.hero.sub}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }} className="mt-8 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link href="/chat" className="inline-flex items-center gap-2 bg-navy dark:bg-gold text-cream dark:text-navy font-bold px-7 py-3.5 rounded-full shadow-gold hover:scale-[1.03] transition-transform text-base">
                {t.hero.cta1}<Arrow className="w-5 h-5 rtl:-scale-x-100" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/opportunities" className="inline-flex items-center gap-2 glass font-bold px-7 py-3.5 rounded-full text-navy dark:text-cream hover:border-gold transition-colors text-base shadow-card">
                {t.hero.cta2}
              </Link>
            </Magnetic>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.25 }} className="mt-4 text-sm text-navy/50 dark:text-cream/50 inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-success" />{t.hero.note}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.35 }} className="mt-10 flex flex-wrap gap-8">
            <div><p className="text-3xl font-extrabold text-navy dark:text-cream"><Counter to={SEED_OPPS.length} suffix="+" /></p><p className="text-sm text-navy/55 dark:text-cream/55 mt-1 max-w-[180px]">{t.hero.stat1}</p></div>
            <div><p className="text-3xl font-extrabold text-navy dark:text-cream"><Counter to={96} suffix="%" /></p><p className="text-sm text-navy/55 dark:text-cream/55 mt-1 max-w-[180px]">{t.hero.stat2}</p></div>
            <div><p className="text-3xl font-extrabold text-navy dark:text-cream"><Counter to={3} /></p><p className="text-sm text-navy/55 dark:text-cream/55 mt-1 max-w-[200px]">{t.hero.stat3}</p></div>
          </motion.div>
        </div>

        <motion.div style={{ y: ySlow }} className="relative mx-auto w-full max-w-[560px]">
          <motion.div initial={{ opacity: 0, y: 40, rotate: 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: .5, duration: .8, ease: [0.22, 1, 0.36, 1] }}>
            <MockChat />
          </motion.div>
          {FLOATERS.map((f, i) => (
            <motion.div key={f.en} style={{ y: i % 2 ? yFast : ySlow, animationDelay: f.delay }}
              className={`absolute ${f.cls} floaty hidden sm:flex items-center gap-2.5 glass rounded-2xl px-3.5 py-2.5 shadow-soft z-10`}>
              <span className="text-xl">{f.flag}</span>
              <span>
                <span className="block text-[13px] font-bold text-navy dark:text-cream leading-tight">{lang === "ar" ? f.ar : f.en}</span>
                <span className="flex items-center gap-1 text-[11px] text-gold-dark dark:text-gold font-semibold"><CalendarClock className="w-3 h-3" />{f.d}</span>
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
