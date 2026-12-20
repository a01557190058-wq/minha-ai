"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MessageCircleQuestion, SearchCheck, Quote, SendHorizonal, X, Check, Languages, Link2, ClipboardCheck, CalendarClock, FilePenLine, GitCompareArrows, FileStack, Scissors, Boxes, Radar, MessagesSquare } from "lucide-react";
import { useI18n } from "./Providers";
import { Counter, Reveal, SectionTitle, Tilt } from "./ui";

/* -------------------------------- Problem -------------------------------- */
export function Problem() {
  const { t } = useI18n();
  const stats = [
    { v: t.problem.c1v, label: t.problem.c1 },
    { v: t.problem.c2v, label: t.problem.c2 },
    { v: t.problem.c3v, label: t.problem.c3 },
  ];
  return (
    <section id="problem" className="relative py-24 bg-navy text-cream overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 pattern-dark" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.problem.kicker} title={t.problem.title} sub={t.problem.body} />
        <div className="grid sm:grid-cols-3 gap-6 -mt-4 mb-16 text-center">
          {stats.map((s, i) => (
            <Reveal key={i} delay={i * .12}>
              <div className="rounded-3xl bg-white/5 border border-white/10 p-6 backdrop-blur">
                <p className="text-4xl sm:text-5xl font-extrabold text-gold">{s.v.startsWith("90") ? <><Counter to={90} suffix="%" />+</> : s.v}</p>
                <p className="mt-2 text-cream/70 leading-relaxed">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          <Reveal>
            <div className="h-full rounded-3xl bg-red-500/[.07] border border-red-400/25 p-7 rotate-[-.6deg]">
              <h3 className="font-extrabold text-xl text-red-300 mb-5">{t.problem.before}</h3>
              <ul className="space-y-3.5">
                {t.problem.beforeItems.map((x: string) => (
                  <li key={x} className="flex items-start gap-3 text-cream/80"><span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-red-500/20 text-red-300 grid place-items-center"><X className="w-3.5 h-3.5" /></span>{x}</li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={.15}>
            <div className="h-full rounded-3xl bg-success/[.09] border border-success/30 p-7 rotate-[.6deg] shadow-gold">
              <h3 className="font-extrabold text-xl text-success mb-5">{t.problem.after}</h3>
              <ul className="space-y-3.5">
                {t.problem.afterItems.map((x: string) => (
                  <li key={x} className="flex items-start gap-3 text-cream/90"><span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-success/25 text-success grid place-items-center"><Check className="w-3.5 h-3.5" /></span>{x}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- How it works (horizontal pinned) -------------------------------- */
export function HowItWorks() {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["1%", "-72%"]);
  const steps = [
    { icon: MessageCircleQuestion, title: t.how.s1t, body: t.how.s1, tint: "bg-gold text-navy" },
    { icon: SearchCheck, title: t.how.s2t, body: t.how.s2, tint: "bg-teal text-white" },
    { icon: Quote, title: t.how.s3t, body: t.how.s3, tint: "bg-navy text-gold dark:bg-gold dark:text-navy" },
    { icon: SendHorizonal, title: t.how.s4t, body: t.how.s4, tint: "bg-success text-white" },
  ];
  return (
    <section id="how" ref={ref} className="relative h-[340vh] scroll-mt-0">
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden bg-cream dark:bg-navy-950">
        <div className="absolute inset-0 pattern opacity-50 dark:opacity-30 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 w-full pt-20">
          <SectionTitle kicker={t.how.kicker} title={t.how.title} />
        </div>
        <div dir="ltr" className="relative w-full">
          <motion.div style={{ x }} dir={lang === "ar" ? "rtl" : "ltr"} className="flex gap-6 px-[6vw] w-[160vw] sm:w-[130vw] lg:w-[105vw]">
            {steps.map((s, i) => (
              <article key={s.title} className="relative shrink-0 w-[78vw] sm:w-[44vw] lg:w-[34vw] rounded-[2rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-soft p-8 overflow-hidden">
                <span className="absolute -top-6 end-2 text-[7rem] font-black text-navy/[.05] dark:text-white/[.05] select-none">{i + 1}</span>
                <span className={`relative inline-grid place-items-center w-16 h-16 rounded-3xl ${s.tint} shadow-card`}><s.icon className="w-8 h-8" /></span>
                <h3 className="relative mt-6 text-2xl font-extrabold text-navy dark:text-cream">{s.title}</h3>
                <p className="relative mt-3 text-navy/65 dark:text-cream/65 leading-relaxed">{s.body}</p>
                {i < steps.length - 1 && <span className="hidden lg:block absolute top-1/2 -end-7 translate-y-[-50%] text-gold text-3xl font-black z-10">←</span>}
              </article>
            ))}
            <div className="shrink-0 w-[10vw]" />
          </motion.div>
          {/* self-drawing connector */}
          <div className="mx-[6vw] mt-10 h-1.5 rounded-full bg-navy/10 dark:bg-white/10 overflow-hidden max-w-3xl">
            <motion.div className="h-full bg-gradient-to-l from-gold to-teal origin-left" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Features bento -------------------------------- */
const FEATURE_DEFS = [
  { icon: Languages, tk: "f1t", bk: "f1", big: true, tint: "text-gold bg-gold/15" },
  { icon: Link2, tk: "f2t", bk: "f2", tint: "text-teal bg-teal/15" },
  { icon: ClipboardCheck, tk: "f3t", bk: "f3", tint: "text-success bg-success/15" },
  { icon: CalendarClock, tk: "f4t", bk: "f4", tint: "text-amberw bg-amberw/15" },
  { icon: FilePenLine, tk: "f5t", bk: "f5", big: true, tint: "text-navy bg-navy/10 dark:text-gold" },
  { icon: GitCompareArrows, tk: "f6t", bk: "f6", tint: "text-teal bg-teal/15" },
];
export function Features() {
  const { t } = useI18n();
  return (
    <section id="features" className="py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.features.kicker} title={t.features.title} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-fr">
          {FEATURE_DEFS.map((f, i) => (
            <Reveal key={f.tk} delay={(i % 4) * .08} className={f.big ? "sm:col-span-2" : ""}>
              <Tilt className="h-full rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card overflow-hidden">
                <div className="p-7 h-full flex flex-col">
                  <span className={`inline-grid place-items-center w-13 h-13 w-[52px] h-[52px] rounded-2xl ${f.tint}`}><f.icon className="w-7 h-7" /></span>
                  <h3 className="mt-4 text-xl font-extrabold text-navy dark:text-cream">{t.features[f.tk]}</h3>
                  <p className="mt-2 text-navy/65 dark:text-cream/65 leading-relaxed">{t.features[f.bk]}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Trust & accuracy -------------------------------- */
const PIPE_ICONS = [FileStack, Scissors, Boxes, Radar, MessagesSquare];
export function Trust() {
  const { t } = useI18n();
  const metrics = [
    { label: t.trust.hit1, v: 84 }, { label: t.trust.hit3, v: 94 },
    { label: t.trust.hit6, v: 96 }, { label: t.trust.cited, v: 84 },
  ];
  return (
    <section id="trust" className="relative py-24 bg-navy-950 text-cream overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 pattern-dark" />
      <div className="absolute top-0 start-1/4 w-96 h-96 bg-teal/10 blur-3xl rounded-full" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.trust.kicker} title={t.trust.title} sub={t.trust.sub} />
        {/* pipeline visualization (forced LTR flow) */}
        <div dir="ltr" className="relative grid grid-cols-5 gap-2 sm:gap-4 max-w-4xl mx-auto mb-14">
          <div className="absolute top-7 inset-x-8 h-[3px] rounded bg-white/10 overflow-hidden">
            <motion.div className="h-full w-1/5 bg-gradient-to-r from-gold to-teal" animate={{ x: ["0%", "400%"] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
          </div>
          {PIPE_ICONS.map((Icon, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: .6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * .22, type: "spring", stiffness: 200, damping: 16 }} className="relative text-center">
              <span className={`mx-auto grid place-items-center w-14 h-14 rounded-full border-2 ${i === 4 ? "bg-gold text-navy border-gold" : "bg-navy-900 text-gold border-gold/50"} shadow-gold relative z-10`}>
                <Icon className="w-6 h-6" />
              </span>
              <p className="mt-2.5 text-[11px] sm:text-sm font-bold text-cream/85 leading-tight px-1">{t.trust.pipeline[i]}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <Reveal>
            <div className="rounded-3xl bg-white/[.05] border border-white/10 p-7 backdrop-blur">
              <h3 className="text-xl font-extrabold text-gold mb-6">{t.trust.validate}</h3>
              <ul className="space-y-4">
                {[t.trust.v1, t.trust.v2, t.trust.v3, t.trust.v4].map((v: string, i: number) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * .12 }} className="flex gap-3 leading-relaxed text-cream/85">
                    <span className="shrink-0 mt-1 w-6 h-6 rounded-full bg-success/20 text-success grid place-items-center text-xs font-black">{i + 1}</span>{v}
                  </motion.li>
                ))}
              </ul>
              <p className="mt-6 text-xs text-cream/45 leading-relaxed border-t border-white/10 pt-4">{t.trust.evalNote}</p>
            </div>
          </Reveal>
          <Reveal delay={.12}>
            <div className="rounded-3xl bg-white/[.05] border border-white/10 p-7 backdrop-blur space-y-6">
              {metrics.map((m, i) => (
                <div key={m.label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-cream/85">{m.label}</span>
                    <span className="text-2xl font-extrabold text-gold"><Counter to={m.v} suffix="%" /></span>
                  </div>
                  <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                    <motion.div className="h-full rounded-full bg-gradient-to-l from-teal to-gold" initial={{ width: "0%" }} whileInView={{ width: `${m.v}%` }} viewport={{ once: true }} transition={{ duration: 1.4, delay: i * .15, ease: [0.22, 1, 0.36, 1] }} />
                  </div>
                </div>
              ))}
              <div className="pt-2 flex flex-wrap gap-2">
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-success/15 text-success border border-success/30">eval/run_eval.py · 50Q</span>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-gold/15 text-gold border border-gold/30">{`Hit@6 96% · Hit@1 84%`}</span>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-teal/15 text-teal border border-teal/30">90d stale-warning ON</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
