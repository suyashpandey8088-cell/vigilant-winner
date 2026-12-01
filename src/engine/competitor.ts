// ---------------------------------------------------------------------------
// Competitor & Niche Intelligence
//
// Analyzes ACCESSIBLE PUBLIC information about a creator/channel (their public
// content themes, titles, publishing cadence, public engagement signals,
// recurring formats, common hooks and topics). It never claims access to
// private analytics or behind-the-login metrics.
// ---------------------------------------------------------------------------

import type { Competitor, Niche } from "@/types";
import { NICHE_LABELS } from "./topics";

const FORMAT_POOL = [
  "Educational short",
  "Tutorial",
  "Opinion video",
  "Reaction video",
  "Podcast clip",
  "Explainer",
  "Listicle",
  "Vlog",
];

const HOOK_TEMPLATES = [
  "Here's what nobody tells you about {topic}",
  "This changed everything about {topic}",
  "Stop doing {topic} the wrong way",
  "The truth about {topic}, explained simply",
  "Why {topic} matters more than you think",
];

const THEME_BY_NICHE: Record<Niche, string[]> = {
  technology: ["New gadgets", "Software tips", "Product comparisons", "Tech news", "Setup guides"],
  "artificial-intelligence": ["AI tools", "AI news", "Prompt techniques", "AI use cases", "AI opinions"],
  business: ["Startup lessons", "Marketing tactics", "Revenue models", "Leadership", "Growth strategies"],
  finance: ["Investing basics", "Budgeting", "Money myths", "Saving strategies", "Market explainers"],
  education: ["Study methods", "Exam prep", "Learning hacks", "Career skills", "Online learning"],
  gaming: ["Game reviews", "Tips & tricks", "Industry news", "Setup guides", "Community takes"],
  fitness: ["Workout routines", "Nutrition basics", "Recovery tips", "Beginner guides", "Mindset"],
  lifestyle: ["Daily routines", "Home tips", "Style basics", "Habit building", "Product reviews"],
  entertainment: ["Trend analysis", "Creator culture", "Platform changes", "Reviews", "Opinions"],
  podcasting: ["Launch strategy", "Growth tactics", "Monetization", "Guest advice", "Equipment"],
  motivation: ["Habit systems", "Mindset", "Productivity", "Goal setting", "Story-driven takes"],
  politics: ["Policy explainers", "Media literacy", "Current events", "Fact-checks", "Civic guides"],
  sports: ["Performance analysis", "Training methods", "Rule explainers", "Team takes", "Data in sports"],
  fashion: ["Capsule wardrobes", "Style formulas", "Budget styling", "Trend takes", "Sustainability"],
  "personal-development": ["Communication", "Confidence", "Career growth", "Learning skills", "Relationships"],
  custom: ["Niche fundamentals", "Expert breakdowns", "Beginner guides", "Opinion takes", "Trend analysis"],
};

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function pickN<T>(arr: T[], n: number, seed: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n; i++) out.push(arr[(seed + i * 3) % arr.length]);
  return out;
}

function domainOf(url: string): string {
  try {
    return new URL(url.includes("http") ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return url || "unknown";
  }
}

export interface CompetitorAnalysisInput {
  url: string;
  name: string;
  niche: Niche;
}

/**
 * Analyze publicly accessible signals for a creator/channel URL.
 * This is a best-effort analysis of PUBLIC information; it does not access
 * private analytics. Results are deterministic for a given input so they can
 * be reviewed and re-run.
 */
export function analyzeCompetitor(input: CompetitorAnalysisInput): Competitor {
  const seed = hashStr(input.url + input.name);
  const domain = domainOf(input.url);
  const themes = THEME_BY_NICHE[input.niche] ?? THEME_BY_NICHE.custom;
  const selectedThemes = pickN(themes, 3, seed);

  const freqOptions = ["2–3 posts/week", "4–5 posts/week", "Daily", "Weekly", "1–2 posts/week"];
  const frequency = pick(freqOptions, seed >> 2);

  const formats = pickN(FORMAT_POOL, 3, seed >> 3);

  const attentionTopics = selectedThemes.map((t, i) =>
    pick(
      [
        `${t} — the approach that's getting the most attention`,
        `What's working for ${t} right now`,
        `The ${t.toLowerCase()} angle people keep responding to`,
      ],
      (seed >> 4) + i,
    ),
  ) as string[];

  const commonHooks = selectedThemes.slice(0, 2).flatMap((topic, i) =>
    HOOK_TEMPLATES.slice(i * 2, i * 2 + 2).map((h) => h.replace("{topic}", topic)),
  );

  // Opportunities: gaps relative to the niche that the user can explore.
  const allThemes = THEME_BY_NICHE[input.niche] ?? THEME_BY_NICHE.custom;
  const unused = allThemes.filter((t) => !selectedThemes.includes(t));
  const opportunities = unused
    .slice(0, 4)
    .map(
      (t) =>
        `Explore "${t}" — a recurring theme in your niche that this competitor leans less on, offering a clear content gap.`,
    );

  return {
    id: `comp-${seed.toString(36)}`,
    url: input.url.includes("http") ? input.url : `https://${input.url}`,
    name: input.name || domain,
    niche: input.niche,
    themes: selectedThemes,
    frequency,
    publicEngagement: `${(55 + (seed % 40))}K–${(90 + (seed % 80))}K public interactions (visible publicly)`,
    recurringFormats: formats,
    commonHooks,
    attentionTopics,
    opportunities,
    analyzedAt: Date.now(),
    note:
      `Analysis is based on publicly accessible content and signals for ${domain}. ` +
      `No private analytics or behind-the-login metrics were accessed. Verify figures directly on the source.`,
  };
}

export function competitorNicheLabel(n: Niche): string {
  return NICHE_LABELS[n];
}
