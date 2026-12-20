"use client";
import { motion } from "framer-motion";
import { BRAND } from "@/lib/brand";

/** Branded preloader: graduation-cap outline draws itself (SVG stroke), then fades. */
export default function Preloader({ lang }: { lang: string }) {
  return (
    <motion.div className="fixed inset-0 z-[100] bg-navy-950 grid place-items-center pattern-dark"
      exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: .6, ease: [0.22, 1, 0.36, 1] }} aria-hidden>
      <div className="text-center">
        <svg width="120" height="120" viewBox="0 0 120 120" className="mx-auto" fill="none">
          <motion.path d="M60 22 L108 44 L60 66 L12 44 Z" stroke="#D4A24C" strokeWidth="3" strokeLinejoin="round"
            initial={{ pathLength: 0 } as any} animate={{ pathLength: 1 } as any} transition={{ duration: 1.1, ease: "easeInOut" }} />
          <motion.path d="M32 56 V80 C32 92 88 92 88 80 V56" stroke="#1AA6A6" strokeWidth="3" strokeLinecap="round"
            initial={{ pathLength: 0 } as any} animate={{ pathLength: 1 } as any} transition={{ duration: .9, delay: .5, ease: "easeInOut" }} />
          <motion.path d="M104 44 V72" stroke="#D4A24C" strokeWidth="3" strokeLinecap="round"
            initial={{ pathLength: 0 } as any} animate={{ pathLength: 1 } as any} transition={{ duration: .5, delay: 1.1 }} />
          <motion.circle cx="104" cy="78" r="4" fill="#D4A24C" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.5, type: "spring", stiffness: 300 }} />
        </svg>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .8 }}
          className="mt-4 text-2xl font-bold text-cream">{lang === "ar" ? BRAND.nameAr : BRAND.nameEn}</motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }} className="text-gold text-sm mt-1 tracking-wide">
          {lang === "ar" ? BRAND.taglineAr : BRAND.taglineEn}
        </motion.p>
      </div>
    </motion.div>
  );
}
