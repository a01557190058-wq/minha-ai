// Canonical seed data lives once in /data/seed (single source for web + api + eval).
// @ts-ignore - JSON import resolved by Next/TS resolveJsonModule
import seedJson from "../../data/seed/scholarships.json";

export interface Opp {
  id: string; title_ar: string; title_en: string; provider: string;
  country: string; country_en: string; level: string[]; field: string[];
  deadline: string; funding_amount: string; funding_amount_en?: string;
  gpa_min?: number; eligibility_ar: string; eligibility_en: string;
  description_ar: string; description_en: string; source_url: string;
  last_verified: string; placeholder?: boolean;
  [k: string]: any;
}
export const SEED_OPPS: Opp[] = (seedJson as any).scholarships as Opp[];

export const FLAGS: Record<string, string> = {
  "United Kingdom": "🇬🇧", "United States": "🇺🇸", "Germany": "🇩🇪", "European Union": "🇪🇺",
  "Türkiye": "🇹🇷", "France": "🇫🇷", "Japan": "🇯🇵", "Australia": "🇦🇺", "Canada": "🇨🇦",
  "Hungary": "🇭🇺", "China": "🇨🇳", "South Korea": "🇰🇷", "Sweden": "🇸🇪", "Saudi Arabia": "🇸🇦",
  "UAE": "🇦🇪", "Qatar": "🇶🇦", "New Zealand": "🇳🇿", "Italy": "🇮🇹", "Poland": "🇵🇱",
  "Romania": "🇷🇴", "Spain": "🇪🇸", "Various": "🌍",
};
export function daysLeft(deadline?: string) {
  if (!deadline) return null;
  const d = Math.ceil((new Date(deadline + "T23:59:59").getTime() - Date.now()) / 86400000);
  return d;
}
export function oppTitle(o: Opp, lang: string) { return lang === "ar" ? o.title_ar : o.title_en; }
export function oppDesc(o: Opp, lang: string) { return lang === "ar" ? o.description_ar : o.description_en; }
export function oppFunding(o: Opp, lang: string) { return lang === "ar" ? o.funding_amount : (o.funding_amount_en || o.funding_amount); }
export function oppElig(o: Opp, lang: string) { return lang === "ar" ? o.eligibility_ar : o.eligibility_en; }
