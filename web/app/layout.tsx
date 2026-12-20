import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL("https://minha.ai"),
  title: `${BRAND.nameEn} | ${BRAND.nameAr} — مساعد المنح الموثّق بالذكاء الاصطناعي`,
  description:
    "مساعد ذكاء اصطناعي عربي-أول يساعد الطلاب والباحثين على إيجاد المنح والبعثات والبرامج الجامعية — بإجابات موثّقة المصدر فقط، بالعربية الفصحى واللهجة المصرية والإنجليزية. | Arabic-first RAG assistant for verified scholarships with citations.",
  keywords: ["منح دراسية", "scholarships", "بعثات", "Chevening", "Fulbright", "DAAD", "Erasmus Mundus", "ذكاء اصطناعي", "RAG"],
  openGraph: {
    title: `${BRAND.nameAr} — ${BRAND.taglineAr}`,
    description: BRAND.taglineEn,
    type: "website", locale: "ar_EG", siteName: BRAND.nameEn,
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: BRAND.nameAr }],
  },
  twitter: { card: "summary_large_image", title: `${BRAND.nameAr} | ${BRAND.nameEn}`, description: BRAND.taglineEn },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: BRAND.nameEn, alternateName: BRAND.nameAr,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  inLanguage: ["ar", "en"],
  description: "Verified, citation-grounded AI assistant for scholarships and grants (RAG).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Tajawal:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <Providers>
          <Nav />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
