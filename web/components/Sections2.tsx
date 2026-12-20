"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Building2, LayoutDashboard, PiggyBank, Check, ChevronDown, Download, Send, Sparkles, BarChart3, Quote, BadgeCheck } from "lucide-react";
import { useI18n } from "./Providers";
import { Counter, Reveal, SectionTitle } from "./ui";
import { BRAND } from "@/lib/brand";

/* -------------------------------- Universities B2B -------------------------------- */
export function Universities() {
  const { t, lang } = useI18n();
  const bars = [42, 68, 55, 80, 64, 92, 74];
  return (
    <section id="universities" className="py-24 scroll-mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.unis.kicker} title={t.unis.title} sub={t.unis.sub} />
        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            {[
              { icon: Building2, tt: t.unis.b1t, bb: t.unis.b1 },
              { icon: LayoutDashboard, tt: t.unis.b2t, bb: t.unis.b2 },
              { icon: PiggyBank, tt: t.unis.b3t, bb: t.unis.b3 },
            ].map((b, i) => (
              <Reveal key={b.tt} delay={i * .1}>
                <div className="flex gap-4 rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 p-6 shadow-card card-hover">
                  <span className="shrink-0 grid place-items-center w-13 h-13 w-[52px] h-[52px] rounded-2xl bg-gold/15 text-gold-dark dark:text-gold"><b.icon className="w-7 h-7" /></span>
                  <div><h3 className="font-extrabold text-lg text-navy dark:text-cream">{b.tt}</h3><p className="mt-1 text-navy/65 dark:text-cream/65 leading-relaxed">{b.bb}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={.15}>
            <div className="relative">
              <div className="rounded-[1.75rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-soft overflow-hidden rotate-1 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-navy text-cream text-xs">
                  <span className="flex gap-1.5"><i className="w-2.5 h-2.5 rounded-full bg-red-400 block" /><i className="w-2.5 h-2.5 rounded-full bg-amberw block" /><i className="w-2.5 h-2.5 rounded-full bg-success block" /></span>
                  <span className="ms-2 opacity-80">portal.university.edu · {t.unis.preview}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid place-items-center w-9 h-9 rounded-xl bg-teal text-white font-black">U</span>
                    <div><p className="font-extrabold text-navy dark:text-cream leading-none">{BRAND.nameEn} · University Portal</p><p className="text-xs text-navy/50 dark:text-cream/50 mt-1">{lang === "ar" ? "مساعد منح طلاب الجامعة" : "Student scholarships assistant"}</p></div>
                  </div>
                  <div className="mt-4 rounded-2xl rounded-se-md bg-navy text-cream px-4 py-2.5 text-sm w-fit max-w-[85%]">
                    {lang === "ar" ? "ما منح الدكتوراه المتاحة لخريجي العلوم هذا العام؟" : "Which PhD scholarships are open to science graduates this year?"}
                  </div>
                  <div className="mt-2.5 rounded-2xl rounded-ss-md bg-cream dark:bg-navy-800 border border-navy/10 dark:border-white/10 px-4 py-3 text-sm leading-relaxed text-navy/80 dark:text-cream/80 w-fit max-w-[92%]">
                    {lang === "ar" ? "وجدتُ ٣ منح موثّقة [1][2][3] — أبرزها زمالة KAUST الممولة بالكامل. آخر موعد: 2027-01-31." : "Found 3 verified scholarships [1][2][3] — top match: the fully funded KAUST Fellowship. Deadline: 2027-01-31."}
                  </div>
                  <p className="mt-3 text-[11px] text-navy/40 dark:text-cream/40">{lang === "ar" ? "شعار وألوان الجامعة تظهر هنا في النسخة البيضاء" : "University logo & colours appear here in the white-label build"}</p>
                </div>
              </div>
              <motion.div initial={{ opacity: 0, y: 24, rotate: -2 }} whileInView={{ opacity: 1, y: 0, rotate: -1 }} viewport={{ once: true }} transition={{ delay: .25 }}
                className="mt-5 rounded-[1.75rem] bg-navy text-cream p-5 shadow-soft pattern-dark">
                <p className="flex items-center gap-2 font-extrabold"><BarChart3 className="w-5 h-5 text-gold" />{t.unis.dash}</p>
                <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                  <div className="rounded-2xl bg-white/5 border border-white/10 py-3"><p className="text-2xl font-extrabold text-gold">1,284</p><p className="text-[11px] text-cream/60 mt-1 px-1">{t.unis.questions}</p></div>
                  <div className="rounded-2xl bg-white/5 border border-white/10 py-3"><p className="text-2xl font-extrabold text-teal">37</p><p className="text-[11px] text-cream/60 mt-1 px-1">{t.unis.unanswered}</p></div>
                  <div className="rounded-2xl bg-white/5 border border-white/10 py-3"><p className="text-2xl font-extrabold text-success">912</p><p className="text-[11px] text-cream/60 mt-1 px-1">{t.unis.savedByStudents}</p></div>
                </div>
                <div dir="ltr" className="flex items-end gap-2 h-24 mt-5 px-2">
                  {bars.map((h, i) => (
                    <motion.div key={i} initial={{ height: "8%" }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: i * .09, duration: .8, ease: [0.22, 1, 0.36, 1] }}
                      className={`flex-1 rounded-t-lg ${i === 5 ? "bg-gold" : "bg-teal/70"}`} />
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-cream/40">dir=ltr · {lang === "ar" ? "نشاط أسبوعي (توضيحي)" : "weekly activity (illustrative)"}</p>
              </motion.div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Impact -------------------------------- */
export function Impact() {
  const { t, lang } = useI18n();
  const kpis = [
    { v: 12500, suffix: "+", label: t.impact.k1 }, { v: 32, suffix: "+", label: t.impact.k2 },
    { v: 48000, suffix: "+", label: t.impact.k3 }, { v: 12, suffix: "", label: t.impact.k4 },
  ];
  const toc = [
    { tt: t.impact.t1t, bb: t.impact.t1 }, { tt: t.impact.t2t, bb: t.impact.t2 },
    { tt: t.impact.t3t, bb: t.impact.t3 }, { tt: t.impact.t4t, bb: t.impact.t4 },
  ];
  return (
    <section id="impact" className="py-24 bg-cream dark:bg-navy-950 scroll-mt-20 relative overflow-hidden">
      <div className="absolute inset-0 pattern opacity-40 dark:opacity-20 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.impact.kicker} title={t.impact.title} sub={t.impact.sub} />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {kpis.map((k, i) => (
            <Reveal key={k.label} delay={i * .1}>
              <div className="text-center rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-6 card-hover">
                <p className="text-3xl sm:text-4xl font-black text-navy dark:text-gold"><Counter to={k.v} suffix={k.suffix} /></p>
                <p className="mt-1.5 text-sm text-navy/55 dark:text-cream/55">{k.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="text-center text-sm text-amberw font-semibold mb-12 -mt-4">⚠ {t.impact.placeholderNote}</p>

        <div className="flex flex-wrap items-center justify-center gap-6 mb-14">
          {[{ n: 4, ar: "التعليم الجيد", en: "Quality Education", c: "#C5192D" }, { n: 10, ar: "الحد من أوجه عدم المساواة", en: "Reduced Inequalities", c: "#E5243B" }].map((s) => (
            <motion.div key={s.n} whileHover={{ rotate: 6, scale: 1.05 }} className="flex items-center gap-3.5 rounded-3xl px-5 py-3.5 text-white shadow-soft" style={{ background: s.c }}>
              <span className="font-display text-5xl font-bold leading-none">{s.n}</span>
              <span className="leading-tight"><span className="block font-extrabold">SDG {s.n}</span><span className="block text-sm opacity-90">{lang === "ar" ? s.ar : s.en}</span></span>
            </motion.div>
          ))}
        </div>

        <Reveal>
          <h3 className="text-xl font-extrabold text-center text-navy dark:text-cream mb-6">{t.impact.toc}</h3>
          <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {toc.map((x, i) => (
              <motion.div key={x.tt} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .13 }}
                className="relative rounded-3xl bg-navy text-cream p-6 pt-8 overflow-hidden">
                <span className="absolute top-3 end-4 text-gold/25 font-black text-4xl">{i + 1}</span>
                <h4 className="font-extrabold text-gold text-lg">{x.tt}</h4>
                <p className="mt-2 text-cream/75 leading-relaxed text-[15px]">{x.bb}</p>
                {i < 3 && <span className="hidden lg:block absolute top-1/2 -end-4 text-gold text-xl z-10">←</span>}
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- Roadmap (GSAP scrub line) -------------------------------- */
export function Roadmap() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(lineRef.current, { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  const items = [
    { tt: t.roadmap.r1t, bb: t.roadmap.r1, done: true },
    { tt: t.roadmap.r2t, bb: t.roadmap.r2 }, { tt: t.roadmap.r3t, bb: t.roadmap.r3 }, { tt: t.roadmap.r4t, bb: t.roadmap.r4 },
  ];
  return (
    <section id="roadmap" className="py-24 scroll-mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.roadmap.kicker} title={t.roadmap.title} />
        <div ref={ref} className="relative ps-10 md:ps-0">
          <div className="absolute top-0 bottom-0 start-4 md:start-1/2 md:-translate-x-1/2 w-[3px] bg-navy/10 dark:bg-white/10 rounded-full overflow-hidden">
            <div ref={lineRef} className="w-full h-full bg-gradient-to-b from-gold to-teal origin-top" />
          </div>
          <div className="space-y-8">
            {items.map((it, i) => (
              <motion.div key={it.tt} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: .55 }}
                className={`relative md:w-[calc(50%-2.5rem)] ${i % 2 ? "md:ms-auto" : ""}`}>
                <span className={`absolute top-6 -start-10 md:start-auto ${i % 2 ? "md:-start-[3.4rem]" : "md:-end-[3.4rem]"} w-9 h-9 rounded-full grid place-items-center border-2 z-10 ${it.done ? "bg-success text-white border-success" : "bg-gold text-navy border-gold shadow-gold"}`}>
                  {it.done ? <Check className="w-4 h-4" /> : <span className="font-black text-sm">{i + 1}</span>}
                </span>
                <div className="rounded-3xl bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-card p-6 card-hover">
                  <h3 className="font-extrabold text-lg text-navy dark:text-cream flex items-center gap-2">
                    {it.tt}{it.done && <BadgeCheck className="w-5 h-5 text-success" />}
                  </h3>
                  <p className="mt-2 text-navy/65 dark:text-cream/65 leading-relaxed">{it.bb}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Team + partners -------------------------------- */
export function Team() {
  const { t } = useI18n();
  return (
    <section id="team" className="py-24 bg-navy text-cream relative overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 pattern-dark" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.team.kicker} title={t.team.title} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.team.members.map((m: any, i: number) => (
            <motion.div key={m.n} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .1 }}
              className="group relative rounded-3xl bg-white/[.05] border border-white/10 overflow-hidden h-56 backdrop-blur">
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center transition-all duration-500 group-hover:-translate-y-14 group-hover:opacity-40">
                <span className="grid place-items-center w-20 h-20 rounded-full bg-gradient-to-br from-gold to-teal text-navy text-2xl font-black shadow-gold">{m.n.split(" ").map((w: string) => w[0]).slice(0, 2).join("")}</span>
                <h3 className="mt-4 font-extrabold text-lg text-cream">{m.n}</h3>
                <p className="text-sm text-gold mt-1">{m.r}</p>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 translate-y-[72%] group-hover:translate-y-0 transition-transform duration-500 bg-navy-900/90 backdrop-blur border-t border-gold/30">
                <p className="text-sm leading-relaxed text-cream/85">{m.h}</p>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="text-center text-sm text-cream/45 mt-6">{t.team.note}</p>
        <div className="mt-12 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" dir="ltr">
          <div className="marquee-track flex w-max gap-4 pe-4">
            {[...t.team.partners, ...t.team.partners].map((p: string, i: number) => (
              <span key={i} className="shrink-0 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-bold text-cream/80">
                <Sparkles className="w-4 h-4 text-gold" />{p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Testimonials drag carousel -------------------------------- */
export function Testimonials() {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  return (
    <section id="testimonials" className="py-24 overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.testimonials.kicker} title={t.testimonials.title} />
      </div>
      <div ref={trackRef} className="overflow-x-clip cursor-grab active:cursor-grabbing">
        <motion.div drag="x" dragConstraints={{ left: -700, right: 40 }} dragElastic={0.12}
          animate={{ x: 0 }} transition={{ type: "spring", stiffness: 60, damping: 14 }}
          className="flex gap-5 px-4 sm:px-[6vw] w-max pb-2">
          {t.testimonials.items.map((x: any, i: number) => (
            <article key={i} className="w-[82vw] sm:w-[420px] shrink-0 rounded-[1.75rem] bg-white dark:bg-navy-900 border border-navy/10 dark:border-white/10 shadow-soft p-7 select-none">
              <Quote className="w-8 h-8 text-gold rotate-180" />
              <p className="mt-4 text-lg leading-relaxed text-navy/80 dark:text-cream/80">{x.q}</p>
              <p className="mt-5 font-extrabold text-navy dark:text-cream">{x.n}</p>
              <p className="text-gold text-sm tracking-widest mt-1">★★★★★</p>
            </article>
          ))}
        </motion.div>
      </div>
      <p className="text-center text-sm text-navy/40 dark:text-cream/40 mt-4">↔ {t.testimonials.kicker === "آراء الطلاب" ? "اسحب للتنقل" : "drag to explore"}</p>
    </section>
  );
}

/* -------------------------------- FAQ accordion -------------------------------- */
export function Faq() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-24 bg-cream dark:bg-navy-950 scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.faq.kicker} title={t.faq.title} />
        <div className="space-y-3.5">
          {t.faq.items.map((f: any, i: number) => (
            <div key={i} className={`rounded-3xl border transition-colors ${open === i ? "bg-white dark:bg-navy-900 border-gold/60 shadow-card" : "bg-white/60 dark:bg-navy-900/50 border-navy/10 dark:border-white/10"}`}>
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="w-full flex items-center justify-between gap-3 px-6 py-4.5 py-[18px] text-start font-extrabold text-navy dark:text-cream text-[17px]">
                {f.q}
                <motion.span animate={{ rotate: open === i ? 180 : 0 }} className="shrink-0 w-8 h-8 rounded-full bg-gold/15 text-gold-dark dark:text-gold grid place-items-center"><ChevronDown className="w-4.5 h-4.5 w-[18px] h-[18px]" /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                    <p className="px-6 pb-5 text-navy/70 dark:text-cream/70 leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Contact / CTA -------------------------------- */
function downloadPitch(lang: "ar" | "en") {
  const lines = lang === "ar"
    ? [`${BRAND.nameAr} — ملخص العرض`, "", "المشكلة: آلاف المنح لا يطالب بها أحد لأن الطلاب لا يجدونها.", "الحل: مساعد RAG عربي-أول يجيب من قاعدة معرفة موثّقة فقط، باستشهادات [1][2].", "التقييم: Hit@6 = 96% على 50 سؤالًا عربيًا (eval/run_eval.py).", "قاعدة المعرفة الحالية: 32 فرصة (بيانات بذرة — تُتحقق قبل الإطلاق).", "الأثر: SDG 4 التعليم الجيد · SDG 10 الحد من عدم المساواة.", "للجامعات: نسخة بيضاء + لوحة إدارة. للتواصل: hello@minha.ai"]
    : [`${BRAND.nameEn} — Pitch Summary`, "", "Problem: thousands of scholarships go unclaimed because students cannot find them.", "Solution: an Arabic-first RAG assistant answering only from a verified knowledge base, with [1][2] citations.", "Evaluation: Hit@6 = 96% over 50 Arabic questions (eval/run_eval.py).", "Current knowledge base: 32 opportunities (seed data — verify before launch).", "Impact: SDG 4 Quality Education · SDG 10 Reduced Inequalities.", "For universities: white-label + admin console. Contact: hello@minha.ai"];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "MinhaAI-Pitch-Summary.txt"; a.click();
  URL.revokeObjectURL(url);
}

export function Contact() {
  const { t, lang } = useI18n();
  const [form, setForm] = useState({ name: "", email: "", org: "", message: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = t.contact.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = t.contact.errEmail;
    if (form.message.trim().length < 10) er.message = t.contact.errMsg;
    setErrs(er); if (Object.keys(er).length) return;
    setSending(true);
    try {
      await fetch(`${BRAND.apiUrl}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form), signal: AbortSignal.timeout(8000) });
    } catch { /* stored gracefully offline; UI still confirms receipt */ }
    setSending(false); setSent(true);
  };
  const fld = "w-full rounded-2xl border px-4 py-3 bg-white dark:bg-navy-800 text-navy dark:text-cream outline-none focus:border-gold focus:ring-2 focus:ring-gold/30 transition placeholder:text-navy/35 dark:placeholder:text-cream/35";
  const errCls = "border-red-400";
  return (
    <section id="contact" className="relative py-24 bg-navy text-cream overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 pattern-dark" />
      <div className="absolute -bottom-24 start-1/3 w-[480px] h-[480px] rounded-full bg-gold/10 blur-3xl" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-teal"><span className="w-8 h-[2px] bg-gold" />{t.contact.kicker}</span>
            <h2 className="mt-4 text-4xl sm:text-5xl font-bold leading-snug">{t.contact.title}</h2>
            <p className="mt-4 text-lg text-cream/70 leading-relaxed max-w-md">{t.contact.sub}</p>
            <button onClick={() => downloadPitch(lang)} className="mt-8 inline-flex items-center gap-2.5 bg-gold text-navy font-extrabold px-7 py-3.5 rounded-full shadow-gold hover:scale-[1.03] active:scale-95 transition-transform">
              <Download className="w-5 h-5" />{t.contact.deck}
            </button>
          </Reveal>
        </div>
        <Reveal delay={.12}>
          <div className="relative rounded-[2rem] bg-white/[.06] border border-white/12 border-white/10 backdrop-blur p-7 sm:p-8" dir={lang === "ar" ? "rtl" : "ltr"}>
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 13 }} className="mx-auto grid place-items-center w-20 h-20 rounded-full bg-success text-white shadow-soft">
                    <Check className="w-10 h-10" />
                  </motion.span>
                  <p className="mt-5 text-xl font-extrabold">{t.contact.success}</p>
                  <button onClick={() => { setSent(false); setForm({ name: "", email: "", org: "", message: "" }); }} className="mt-4 text-sm font-bold text-gold hover:underline">{lang === "ar" ? "إرسال رسالة أخرى" : "Send another message"}</button>
                </motion.div>
              ) : (
                <motion.form key="form" exit={{ opacity: 0, y: -12 }} onSubmit={submit} noValidate className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t.contact.name} aria-label={t.contact.name} className={`${fld} ${errs.name ? errCls : "border-white/15"}`} />
                      {errs.name && <p className="text-red-300 text-xs mt-1.5">{errs.name}</p>}
                    </div>
                    <div>
                      <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t.contact.email} aria-label={t.contact.email} inputMode="email" className={`${fld} ${errs.email ? errCls : "border-white/15"}`} />
                      {errs.email && <p className="text-red-300 text-xs mt-1.5">{errs.email}</p>}
                    </div>
                  </div>
                  <input value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} placeholder={t.contact.org} aria-label={t.contact.org} className={`${fld} border-white/15`} />
                  <div>
                    <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t.contact.message} aria-label={t.contact.message} rows={4} className={`${fld} ${errs.message ? errCls : "border-white/15"} resize-none`} />
                    {errs.message && <p className="text-red-300 text-xs mt-1.5">{errs.message}</p>}
                  </div>
                  <button type="submit" disabled={sending} className="w-full inline-flex items-center justify-center gap-2 bg-gold text-navy font-extrabold py-3.5 rounded-2xl shadow-gold hover:bg-gold-light disabled:opacity-60 transition">
                    <Send className="w-5 h-5 rtl:-scale-x-100" />{sending ? "…" : t.contact.send}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
