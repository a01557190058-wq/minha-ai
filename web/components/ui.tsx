"use client";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, MouseEvent } from "react";

export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: .7, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-teal dark:text-teal">
      <span className="w-8 h-[2px] bg-gold inline-block" />{children}<span className="w-8 h-[2px] bg-gold inline-block" />
    </span>
  );
}

export function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <Reveal className="text-center max-w-3xl mx-auto mb-12">
      <Kicker>{kicker}</Kicker>
      <h2 className="mt-4 text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-snug text-navy dark:text-cream">{title}</h2>
      {sub && <p className="mt-4 text-lg text-navy/65 dark:text-cream/65 leading-relaxed">{sub}</p>}
    </Reveal>
  );
}

/** Animated counter that counts up when scrolled into view. */
export function Counter({ to, suffix = "", prefix = "", duration = 1600 }: { to: number; suffix?: string; prefix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }
    let raf = 0; const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return <span ref={ref}>{prefix}{v.toLocaleString("en-US")}{suffix}</span>;
}

/** Magnetic button wrapper: element leans toward the cursor. */
export function Magnetic({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const onMove = (e: MouseEvent) => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return;
    setPos({ x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28 });
  };
  return (
    <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={() => setPos({ x: 0, y: 0 })}
      animate={{ x: pos.x, y: pos.y }} transition={{ type: "spring", stiffness: 180, damping: 16 }} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  );
}

/** 3D tilt card with a cursor-following glow. */
export function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tr, setTr] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const onMove = (e: MouseEvent) => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return;
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    setTr({ rx: (0.5 - py) * 10, ry: (px - 0.5) * 12, gx: px * 100, gy: py * 100 });
  };
  return (
    <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={() => setTr({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      animate={{ rotateX: tr.rx, rotateY: tr.ry }} transition={{ type: "spring", stiffness: 160, damping: 18 }}
      style={{ transformPerspective: 900, background: `radial-gradient(420px circle at ${tr.gx}% ${tr.gy}%, rgba(212,162,76,.14), transparent 65%)` }}
      className={className}>
      {children}
    </motion.div>
  );
}
