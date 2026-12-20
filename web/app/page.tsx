"use client";
import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import ChatBox, { type Msg } from "@/components/Chat";
import { Problem, HowItWorks, Features, Trust } from "@/components/Sections1";
import { Universities, Impact, Roadmap, Team, Testimonials, Faq, Contact } from "@/components/Sections2";
import { Reveal, SectionTitle } from "@/components/ui";
import { useI18n } from "@/components/Providers";

function LiveDemo() {
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([]);
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;
  return (
    <section id="demo" className="relative py-24 scroll-mt-20 overflow-hidden">
      <div className="absolute inset-0 pattern opacity-40 dark:opacity-20 pointer-events-none" />
      <div className="absolute top-10 end-1/4 w-96 h-96 bg-gold/15 blur-3xl rounded-full pointer-events-none" />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
        <SectionTitle kicker={t.demo.kicker} title={t.demo.title} sub={t.demo.sub} />
        <Reveal>
          <div className="rounded-[2rem] glass shadow-soft overflow-hidden">
            <ChatBox messages={messages} onMessages={setMessages} compact />
          </div>
          <div className="text-center mt-6">
            <Link href="/chat" className="inline-flex items-center gap-2 font-extrabold text-gold-dark dark:text-gold hover:gap-3.5 transition-all">
              {t.demo.openFull}<Arrow className="w-5 h-5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const { lang } = useI18n();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <AnimatePresence>{loading && <Preloader lang={lang} key="pre" />}</AnimatePresence>
      <Hero />
      <Problem />
      <HowItWorks />
      <LiveDemo />
      <Features />
      <Trust />
      <Universities />
      <Impact />
      <Roadmap />
      <Team />
      <Testimonials />
      <Faq />
      <Contact />
    </>
  );
}
