"use client";
import Link from "next/link";
import { useI18n } from "./Providers";
import { Logo } from "./Nav";

export default function Footer() {
  const { t, lang } = useI18n();
  const cols = [
    { h: lang === "ar" ? "المنتج" : "Product", links: [["/#demo", t.nav.demo], ["/opportunities", t.nav.opps], ["/chat", t.nav.start], ["/profile", t.nav.profile]] },
    { h: lang === "ar" ? "الجامعات" : "Universities", links: [["/#universities", t.nav.universities], ["/admin", t.nav.admin], ["/#contact", t.contact.kicker]] },
    { h: lang === "ar" ? "الثقة" : "Trust", links: [["/#trust", t.nav.trust], ["/#faq", t.nav.faq], ["/#impact", t.nav.impact]] },
  ];
  return (
    <footer className="relative mt-0 bg-navy-950 text-cream overflow-hidden">
      <div className="absolute inset-0 pattern-dark opacity-70 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid md:grid-cols-5 gap-10">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 text-cream/70 leading-relaxed max-w-sm">{t.footer.tag}</p>
            <div className="mt-5 flex gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#C5192D] text-white px-3 py-1.5 rounded-full">SDG 4 · {lang === "ar" ? "التعليم الجيد" : "Quality Education"}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E5243B] text-white px-3 py-1.5 rounded-full">SDG 10 · {lang === "ar" ? "الحد من عدم المساواة" : "Reduced Inequalities"}</span>
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.h}>
              <h4 className="font-bold text-gold mb-3">{c.h}</h4>
              <ul className="space-y-2.5 text-cream/75">
                {c.links.map(([href, label]) => (
                  <li key={label as string}><Link href={href as string} className="hover:text-gold transition">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="gold-line my-8 opacity-40" />
        <div className="flex flex-col sm:flex-row justify-between gap-3 text-sm text-cream/55">
          <p>{t.footer.rights}</p><p>{t.footer.made}</p>
        </div>
      </div>
    </footer>
  );
}
