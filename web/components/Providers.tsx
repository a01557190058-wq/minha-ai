"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import { dict } from "@/lib/dict";
import type { Lang } from "@/lib/brand";

interface Ctx { lang: Lang; setLang: (l: Lang) => void; dark: boolean; toggleDark: () => void; t: any; dir: "rtl" | "ltr" }
const LangCtx = createContext<Ctx>({ lang: "ar", setLang: () => {}, dark: false, toggleDark: () => {}, t: dict.ar, dir: "rtl" });
export const useI18n = () => useContext(LangCtx);

export default function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try {
      const l = localStorage.getItem("minha_lang") as Lang | null;
      if (l === "en" || l === "ar") setLangState(l);
      const d = localStorage.getItem("minha_theme");
      if (d === "dark" || (!d && window.matchMedia("(prefers-color-scheme: dark)").matches)) setDark(true);
    } catch {}
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang; el.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("minha_lang", lang); } catch {}
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("minha_theme", dark ? "dark" : "light"); } catch {}
  }, [dark]);

  // Lenis smooth scroll (skipped for reduced-motion users)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const toggleDark = useCallback(() => setDark((d) => !d), []);

  return (
    <LangCtx.Provider value={{ lang, setLang, dark, toggleDark, t: dict[lang] || dict.ar, dir: lang === "ar" ? "rtl" : "ltr" }}>
      {children}
    </LangCtx.Provider>
  );
}
