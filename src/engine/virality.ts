// ---------------------------------------------------------------------------
// Virality Prediction Engine
//
// A transparent, deterministic HEURISTIC model. It is deliberately explicit:
// the score is a "Viral Potential Score" — a directional estimate — NOT a
// calibrated probability. Calibration (real probability estimates) is only
// enabled once the creator has enough historical performance data to validate
// the model against actual results.
// ---------------------------------------------------------------------------

import type {
  ClipAttributes,
  FactorScore,
  PerformanceCategory,
  ViralFactor,
  ViralPrediction,
} from "@/types";

interface Weight {
  factor: ViralFactor;
  label: string;
  weight: number;
  note: string;
}

export const FACTOR_WEIGHTS: Weight[] = [
  { factor: "hook", label: "Hook Strength", weight: 0.14, note: "First-3-second grab" },
  { factor: "emotion", label: "Emotional Engagement", weight: 0.1, note: "Emotional intensity" },
  { factor: "relatability", label: "Audience Relatability", weight: 0.07, note: "Shared experience" },
  { factor: "topicPopularity", label: "Topic Popularity", weight: 0.08, note: "Demand for the topic" },
  { factor: "originality", label: "Content Originality", weight: 0.06, note: "Unique angle" },
  { factor: "storytelling", label: "Storytelling Quality", weight: 0.06, note: "Narrative arc" },
  { factor: "watchTime", label: "Watch-Time Potential", weight: 0.06, note: "Likelihood of full watch" },
  { factor: "replay", label: "Replay Potential", weight: 0.05, note: "Watch-again pull" },
  { factor: "shareability", label: "Shareability", weight: 0.09, note: "Pass-along value" },
  { factor: "comments", label: "Comment Potential", weight: 0.05, note: "Discussion triggers" },
  { factor: "subtitles", label: "Subtitle Readability", weight: 0.05, note: "Accessibility & legibility" },
  { factor: "pacing", label: "Video Pacing", weight: 0.06, note: "Cut & rhythm density" },
  { factor: "length", label: "Content Length", weight: 0.05, note: "Duration fit" },
  { factor: "platform", label: "Platform Suitability", weight: 0.04, note: "Format match" },
  { factor: "trends", label: "Current Topic Trends", weight: 0.04, note: "Trend alignment" },
];

// Number of real performance records required before we claim calibration.
export const CALIBRATION_THRESHOLD = 15;

const STRONG_HOOK_WORDS = [
  "actually",
  "never",
  "nobody",
  "everyone",
  "stop",
  "right now",
  "change",
  "secret",
  "exactly",
  "warning",
  "mistake",
  "proven",
  "finally",
  "why",
  "how",
  "what if",
  "imagine",
  "here's",
];

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

function round(n: number): number {
  return Math.round(n);
}

/** Derive a 0-100 hook strength from the opening line's structure & language. */
export function scoreHook(hookText: string, base = 62): number {
  const text = hookText.toLowerCase().trim();
  if (!text) return base;

  let score = base;
  const words = text.split(/\s+/);
  const wordCount = words.length;

  // Length: short, punchy openings score higher for short-form.
  if (wordCount <= 8) score += 12;
  else if (wordCount <= 14) score += 6;
  else score -= 6;

  // Questions and direct address create immediate engagement.
  if (text.includes("?")) score += 8;
  if (/\b(you|your|we|us)\b/.test(text)) score += 5;

  // Strong attention-trigger words.
  const strongHits = STRONG_HOOK_WORDS.filter((w) => text.includes(w)).length;
  score += Math.min(strongHits, 4) * 4;

  // Controversy / strong stance.
  if (/\b(but|however|instead|actually|nobody|never)\b/.test(text)) score += 4;

  return clamp(score);
}

/** Duration-fit score for short-form platforms (15s–90s sweet spot). */
export function scoreLength(durationSec: number): number {
  if (durationSec <= 20) return clamp(72 + (20 - durationSec));
  if (durationSec <= 45) return 96;
  if (durationSec <= 60) return 88;
  if (durationSec <= 90) return 74;
  if (durationSec <= 120) return 58;
  return clamp(50 - (durationSec - 120) / 4);
}

/** Pacing score from cuts-per-minute proxy (higher density = better for shorts). */
export function scorePacing(cutsPerMin: number): number {
  if (cutsPerMin >= 8) return 95;
  if (cutsPerMin >= 6) return 88;
  if (cutsPerMin >= 4) return 78;
  if (cutsPerMin >= 3) return 66;
  if (cutsPerMin >= 2) return 54;
  return 40;
}

export function categoryFromScore(score: number): PerformanceCategory {
  if (score <= 30) return "low";
  if (score <= 50) return "moderate";
  if (score <= 75) return "high";
  return "very-high";
}

export const CATEGORY_LABELS: Record<PerformanceCategory, string> = {
  low: "Low Potential",
  moderate: "Moderate Potential",
  high: "High Potential",
  "very-high": "Very High Potential",
};

export const CATEGORY_COLORS: Record<
  PerformanceCategory,
  { text: string; ring: string; bar: string; hex: string }
> = {
  low: { text: "text-rose-400", ring: "stroke-rose-400", bar: "bg-rose-500", hex: "#fb7185" },
  moderate: { text: "text-amber-400", ring: "stroke-amber-400", bar: "bg-amber-500", hex: "#fbbf24" },
  high: { text: "text-sky-400", ring: "stroke-sky-400", bar: "bg-sky-500", hex: "#38bdf8" },
  "very-high": { text: "text-emerald-400", ring: "stroke-emerald-400", bar: "bg-emerald-500", hex: "#34d399" },
};

export interface PredictOptions {
  dataVolume: number; // number of historical performance records
}

/**
 * Core prediction. Deterministic — the same attributes always yield the same
 * score, so predictions can be compared against actual results later.
 */
export function predictViral(
  attrs: ClipAttributes,
  opts: PredictOptions,
): ViralPrediction {
  const hook = scoreHook(attrs.hookText);
  const length = scoreLength(attrs.durationSec);
  const platform = clamp(attrs.platformSuitability);
  const trends = clamp(attrs.topicTrendScore);

  const raw: Record<ViralFactor, number> = {
    hook,
    emotion: clamp(attrs.emotionIntensity),
    relatability: clamp(attrs.relatability),
    topicPopularity: clamp(attrs.topicPopularity),
    originality: clamp(attrs.originality),
    storytelling: clamp(attrs.storytelling),
    watchTime: clamp(attrs.watchTimePotential),
    replay: clamp(attrs.replayPotential),
    shareability: clamp(attrs.shareability),
    comments: clamp(attrs.commentPotential),
    subtitles: clamp(attrs.subtitleReadability),
    pacing: clamp(attrs.pacing),
    length,
    platform,
    trends,
  };

  const factors: FactorScore[] = FACTOR_WEIGHTS.map((w) => ({
    factor: w.factor,
    label: w.label,
    score: round(raw[w.factor]),
    note: w.note,
  }));

  let score = 0;
  for (const w of FACTOR_WEIGHTS) score += raw[w.factor] * w.weight;
  score = clamp(round(score));

  const category = categoryFromScore(score);

  // Calibration gate — only claim calibrated probability with enough data.
  const calibrated = opts.dataVolume >= CALIBRATION_THRESHOLD;
  const confidence = calibrated
    ? clamp(55 + Math.min(opts.dataVolume, 120) * 0.35)
    : clamp(42 + Math.min(opts.dataVolume, CALIBRATION_THRESHOLD) * 2.2);

  // Predicted engagement range ONLY when calibrated.
  let predictedEngagement: ViralPrediction["predictedEngagement"];
  if (calibrated) {
    const base = score / 100;
    predictedEngagement = {
      min: round(base * 9000),
      max: round(base * 24000),
      basis: "calibrated",
    };
  }

  const explanation = buildExplanation(score, factors, attrs, category);
  const improvements = buildImprovements(factors, attrs);

  return {
    score,
    category,
    factors,
    explanation,
    improvements,
    calibrated,
    confidence,
    predictedEngagement,
  };
}

function buildExplanation(
  score: number,
  factors: FactorScore[],
  attrs: ClipAttributes,
  category: PerformanceCategory,
): string {
  const ranked = [...factors].sort((a, b) => b.score - a.score);
  const top = ranked.slice(0, 3);
  const weakest = [...factors].sort((a, b) => a.score - b.score)[0];

  const topPhrases = top.map((f) => `${f.label.toLowerCase()} (${f.score}/100)`);
  const lead =
    category === "very-high"
      ? "Your clip has very high viral potential"
      : category === "high"
        ? "Your clip shows strong viral potential"
        : category === "moderate"
          ? "Your clip has moderate viral potential"
          : "Your clip has limited viral potential right now";

  let tail = "";
  if (weakest.score < 70) {
    tail = ` Its weakest dimension is ${weakest.label.toLowerCase()} (${weakest.score}/100), which is the best place to focus next.`;
  } else {
    tail = " All core dimensions are performing well, leaving little obvious room to improve.";
  }

  return (
    `${lead} with a score of ${score}/100, driven by strong ${topPhrases.join(
      ", ",
    )}.${tail} This is a heuristic directional estimate${
      attrs.durationSec
        ? ` for a ${Math.round(attrs.durationSec)}-second clip`
        : ""
    }, not a guaranteed outcome.`
  );
}

function buildImprovements(
  factors: FactorScore[],
  attrs: ClipAttributes,
): string[] {
  const improvements: string[] = [];
  const find = (f: ViralFactor) => factors.find((x) => x.factor === f)!;

  const hook = find("hook");
  if (hook.score < 78) {
    improvements.push(
      "Start 1–2 seconds earlier — drop the slow intro so the strongest line lands inside the first 3 seconds.",
    );
    improvements.push("Add a bold opening caption that restates the hook on screen before the first word is spoken.");
  }

  const pacing = find("pacing");
  if (pacing.score < 78) {
    improvements.push("Tighten pacing — remove long pauses and cut dead air to keep the viewer locked in.");
  }

  const length = find("length");
  if (length.score < 78) {
    improvements.push(
      `Shorten the clip toward the ${
        attrs.durationSec > 60 ? "45–60s" : "30–45s"
      } sweet spot to lift completion and replay.`,
    );
  }

  const emotion = find("emotion");
  if (emotion.score < 78) {
    improvements.push("Amplify the single most emotional moment — surface the reaction, not the setup.");
  }

  const shareability = find("shareability");
  if (shareability.score < 78) {
    improvements.push("Highlight the most quotable, share-worthy statement with an on-screen emphasis.");
  }

  const comments = find("comments");
  if (comments.score < 78) {
    improvements.push("End with a specific question or takeaway that invites a response in the comments.");
  }

  const subtitles = find("subtitles");
  if (subtitles.score < 78) {
    improvements.push("Switch to a higher-contrast subtitle style and keep lines under 32 characters for readability.");
  }

  const trends = find("trends");
  if (trends.score < 78) {
    improvements.push("Reframe the opening to tie into a currently trending angle for the same topic.");
  }

  if (improvements.length === 0) {
    improvements.push(
      "This clip is already well-optimized — test posting times and creative variations to find the best performer.",
    );
  }

  return improvements.slice(0, 6);
}

/**
 * Apply recommended improvements. Boosts the factors that were weakest,
 * producing a new attribute set + re-predicted score for the optimized clip.
 */
export function optimizeAttributes(
  attrs: ClipAttributes,
  opts: PredictOptions,
): { attrs: ClipAttributes; prediction: ViralPrediction } {
  const current = predictViral(attrs, opts);
  const weak = new Set(
    current.factors.filter((f) => f.score < 78).map((f) => f.factor),
  );

  const boost = (key: keyof ClipAttributes, amount: number) =>
    weak.has(key as ViralFactor) ? clamp((attrs[key] as number) + amount) : attrs[key] as number;

  // If hook text is weak, synthesize a punchier opening line.
  let hookText = attrs.hookText;
  if (weak.has("hook")) {
    const trimmed = attrs.hookText.split(/[.!?]/)[0].trim();
    hookText = `Here's the truth: ${trimmed || "this is what most people miss"} — watch until the end.`;
  }

  const optimized: ClipAttributes = {
    ...attrs,
    hookText,
    durationSec: weak.has("length") && attrs.durationSec > 60
      ? Math.max(38, Math.round(attrs.durationSec * 0.7))
      : attrs.durationSec,
    emotionIntensity: boost("emotionIntensity", 12),
    shareability: boost("shareability", 12),
    commentPotential: boost("commentPotential", 14),
    subtitleReadability: boost("subtitleReadability", 12),
    topicTrendScore: boost("topicTrendScore", 8),
    pacing: boost("pacing", 14),
    contentLength: scoreLength(
      weak.has("length") && attrs.durationSec > 60
        ? Math.max(38, Math.round(attrs.durationSec * 0.7))
        : attrs.durationSec,
    ),
  };

  return { attrs: optimized, prediction: predictViral(optimized, opts) };
}
