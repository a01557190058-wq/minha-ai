"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { GraduationCap, Moon, Sun, Menu, X, Globe, MessageCircle } from "lucide-react";
import { useI18n } from "./Providers";
import { BRAND } from "@/lib/brand";

export function Logo({ compact = false }: { compact?: boolean }) {
  const { lang } = useI18n();
  return (
    <Link href="/" className="flex items-center gap-2.5 group" aria-label={BRAND.nameEn}>
      <span className="relative grid place-items-center w-10 h-10 rounded-2xl bg-navy text-gold shadow-gold overflow-hidden">
        <GraduationCap className="w-6 h-6 transition-transform group-hover:-rotate-6" />
        <span className="absolute inset-0 pattern-dark opacity-60" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-bold text-lg text-navy dark:text-cream">{lang === "ar" ? BRAND.nameAr : BRAND.nameEn}</span>
          <span className="block text-[10px] tracking-wide text-gold-dark dark:text-gold font-semibold mt-0.5">{lang === "ar" ? BRAND.nameEn : BRAND.nameAr}</span>
        </span>
      )}
    </Link>
  );
}

export default function Nav() {
  const { lang, setLang, dark, toggleDark, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: .4 });

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const links = [
    { href: "/#problem", label: t.nav.problem }, { href: "/#how", label: t.nav.how },
    { href: "/#demo", label: t.nav.demo }, { href: "/#features", label: t.nav.features },
    { href: "/#trust", label: t.nav.trust }, { href: "/#universities", label: t.nav.universities },
    { href: "/#impact", label: t.nav.impact }, { href: "/#faq", label: t.nav.faq },
  ];

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all ${scrolled ? "glass shadow-card" : "bg-transparent"}`}>
      <motion.div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-l from-gold via-gold-light to-teal origin-right dark:origin-right" style={{ scaleX: progress }} />
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-3" aria-label="Main">
        <Logo />
        <div className="hidden xl:flex items-center gap-1 text-sm font-medium">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="px-3 py-2 rounded-full hover:bg-navy/5 dark:hover:bg-white/10 hover:text-gold-dark dark:hover:text-gold transition">{l.label}</a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/opportunities" className="hidden md:inline-flex px-3 py-2 text-sm font-semibold rounded-full hover:bg-navy/5 dark:hover:bg-white/10">{t.nav.opps}</Link>
          <Link href="/profile" className="hidden md:inline-flex px-3 py-2 text-sm font-semibold rounded-full hover:bg-navy/5 dark:hover:bg-white/10">{t.nav.profile}</Link>
          {/* language switcher with animated indicator */}
          <div className="relative flex rounded-full border border-navy/15 dark:border-white/15 p-1 bg-white/60 dark:bg-navy-900/60" role="group" aria-label="Language">
            {(["ar", "en"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`relative px-3 py-1 text-xs font-bold rounded-full transition-colors ${lang === l ? "text-navy" : "text-navy/60 dark:text-cream/60"}`}>
                {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative z-10 flex items-center gap-1">{l === "ar" ? "عربي" : "EN"}{l === "en" && <Globe className="w-3 h-3" />}</span>
              </button>
            ))}
          </div>
          <button onClick={toggleDark} aria-label="Theme" className="p-2.5 rounded-full border border-navy/15 dark:border-white/15 bg-white/60 dark:bg-navy-900/60 hover:rotate-12 transition-transform">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={dark ? "sun" : "moon"} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 60, opacity: 0 }} transition={{ duration: .2 }} className="block">
                {dark ? <Sun className="w-4.5 h-4.5 w-[18px] h-[18px] text-gold" /> : <Moon className="w-[18px] h-[18px] text-navy" />}
              </motion.span>
            </AnimatePresence>
          </button>
          <Link href="/chat" className="hidden sm:inline-flex items-center gap-2 bg-navy dark:bg-gold text-cream dark:text-navy font-bold text-sm px-5 py-2.5 rounded-full shadow-gold hover:scale-[1.03] active:scale-95 transition-transform">
            <MessageCircle className="w-4 h-4" /> {t.nav.start}
          </Link>
          <button className="xl:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="xl:hidden glass overflow-hidden">
            <div className="px-6 py-4 grid gap-1 text-base font-medium" onClick={() => setOpen(false)}>
              {links.map((l) => <a key={l.href} href={l.href} className="py-2.5 border-b border-navy/5 dark:border-white/5">{l.label}</a>)}
              <Link href="/opportunities" className="py-2.5">{t.nav.opps}</Link>
              <Link href="/profile" className="py-2.5">{t.nav.profile}</Link>
              <Link href="/admin" className="py-2.5">{t.nav.admin}</Link>
              <Link href="/chat" className="mt-3 text-center bg-gold text-navy font-bold py-3 rounded-2xl">{t.nav.start}</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
