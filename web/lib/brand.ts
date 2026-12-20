/** ============================================================
 *  BRAND CONFIG — change the product name / tagline HERE only.
 *  Everything in the UI and API reads from this single file
 *  (API mirror: api/app/config.py reads the same env keys).
 * ============================================================ */
export const BRAND = {
  nameEn: "Minha AI",
  nameAr: "منحة AI",
  shortEn: "Minha",
  shortAr: "منحة",
  taglineEn: "Verified scholarships, answered in your language.",
  taglineAr: "منح موثّقة، بإجابات موثقة المصدر بلغتك.",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  contactEmail: "hello@minha.ai",
  /** Set true only after every seed deadline/amount is re-verified. */
  dataVerified: false,
} as const;
export type Lang = "ar" | "en";
