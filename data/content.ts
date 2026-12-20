/**
 * PLACEHOLDER STATS — clearly marked. Replace with measured figures
 * from the eval script / analytics before submitting to a grant committee.
 * Do NOT present these numbers as audited results.
 */
export const PLACEHOLDER_STATS = {
  _notice: "PLACEHOLDER — verify before launch/submission",
  opportunitiesIndexed: 32, // seed count (real, grows with ingestion)
  studentsHelped: 12500,
  hoursSaved: 48000,
  countriesCovered: 38,
  answerAccuracyPct: 84, // MEASURED locally 2026-12-20: Hit@1 84% (eval/run_eval.py, 50 AR questions)
  citationAccuracyPct: 84, // top-1 source = expected official URL
  hitAt6Pct: 96,
  universitiesPartnered: 12,
} as const;

export const SDG = [
  { n: 4, ar: "التعليم الجيد", en: "Quality Education", color: "#C5192D" },
  { n: 10, ar: "الحد من أوجه عدم المساواة", en: "Reduced Inequalities", color: "#E5243B" },
] as const;
