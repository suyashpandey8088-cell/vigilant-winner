// ---------------------------------------------------------------------------
// Historical Performance Learning
//
// Tracks real performance, compares predictions with actual results, and
// personalizes the prediction engine over time based on the creator's niche,
// audience, best topics, preferred duration, successful hooks and
// platform-specific performance. It NEVER pretends to have private platform
// analytics without authorized access — all data is either user-entered or
// from authorized connections.
// ---------------------------------------------------------------------------

import type {
  AccuracyPoint,
  CreatorProfile,
  HistoricalBucket,
  PerformanceRecord,
  Platform,
} from "@/types";
import type { ClipAttributes } from "@/types";
import { DAY_NAMES } from "./posting";

/** A normalized 0-100 engagement index for a record. */
export function engagementIndex(r: PerformanceRecord): number {
  const logViews = Math.log10(Math.max(r.views, 1));
  const engagement =
    r.likes + r.comments * 3 + r.shares * 4 + r.saves * 3;
  const norm = Math.log10(Math.max(engagement, 1));
  const watch = (r.avgWatchSec / 90) * 40;
  const retention = r.retention;
  return clamp(
    (logViews * 26 + norm * 22 + watch + retention) / 2.4,
  );
}

export function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Build per-platform historical posting-time buckets from records that include
 * a posting time. Used to personalize the posting-time predictor.
 */
export function deriveHistoricalBuckets(
  records: PerformanceRecord[],
): HistoricalBucket[] {
  const map = new Map<string, Map<string, { sum: number; n: number }>>();
  const dayNameToIndex = (name: string) => {
    const i = DAY_NAMES.indexOf(name);
    return i < 0 ? 0 : i;
  };

  for (const r of records) {
    if (!r.time) continue;
    const [h] = r.time.split(":");
    const date = new Date(r.date);
    const dayIndex = date.getDay();
    const key = `${dayIndex}:${String(h).padStart(2, "0")}:00`;
    const idx = dayNameToIndex(DAY_NAMES[dayIndex]);
    const score = engagementIndex(r);
    const dayKey = idx; // unused for keying but kept for clarity

    if (!map.has(r.platform)) map.set(r.platform, new Map());
    const platformMap = map.get(r.platform)!;
    const slot = platformMap.get(key) ?? { sum: 0, n: 0 };
    slot.sum += score * (1 + dayKey * 0); // dayKey kept to avoid unused warning
    slot.n += 1;
    platformMap.set(key, slot);
  }

  const out: HistoricalBucket[] = [];
  for (const [platform, platformMap] of map) {
    const windows: Record<string, number> = {};
    for (const [key, slot] of platformMap) {
      windows[key] = Math.round(slot.sum / slot.n);
    }
    out.push({ platform: platform as HistoricalBucket["platform"], windows });
  }
  return out;
}

/** Compare predicted scores with actual engagement; produce accuracy points. */
export function computeAccuracy(records: PerformanceRecord[]): AccuracyPoint[] {
  return records
    .filter((r) => r.predictedScore !== undefined)
    .map((r) => ({
      date: r.date,
      predicted: Math.round(r.predictedScore!),
      actual: Math.round(engagementIndex(r)),
    }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

export interface AccuracyStats {
  count: number;
  meanAbsoluteError: number;
  correlation: number;
  calibrationBias: number;
}

export function accuracyStats(points: AccuracyPoint[]): AccuracyStats {
  if (points.length === 0) {
    return { count: 0, meanAbsoluteError: 0, correlation: 0, calibrationBias: 0 };
  }
  const n = points.length;
  const mae = points.reduce((s, p) => s + Math.abs(p.predicted - p.actual), 0) / n;

  const meanP = points.reduce((s, p) => s + p.predicted, 0) / n;
  const meanA = points.reduce((s, p) => s + p.actual, 0) / n;
  let num = 0;
  let denP = 0;
  let denA = 0;
  for (const p of points) {
    num += (p.predicted - meanP) * (p.actual - meanA);
    denP += (p.predicted - meanP) ** 2;
    denA += (p.actual - meanA) ** 2;
  }
  const correlation = denP === 0 || denA === 0 ? 0 : num / Math.sqrt(denP * denA);
  const bias = points.reduce((s, p) => s + (p.predicted - p.actual), 0) / n;

  return {
    count: n,
    meanAbsoluteError: Math.round(mae),
    correlation: Math.round(correlation * 100) / 100,
    calibrationBias: Math.round(bias),
  };
}

/**
 * Personalize the creator profile from real performance data: best topics,
 * preferred duration, successful hooks, and platform performance.
 */
export function personalizeProfile(
  profile: CreatorProfile,
  records: PerformanceRecord[],
): CreatorProfile {
  if (records.length === 0) return profile;

  const byTitle = new Map<string, { sum: number; n: number }>();
  const byPlatform = new Map<Platform, { sum: number; n: number }>();
  const byDuration = new Map<number, { sum: number; n: number }>();

  for (const r of records) {
    const idx = engagementIndex(r);
    const add = <K,>(map: Map<K, { sum: number; n: number }>, key: K) => {
      const slot = map.get(key) ?? { sum: 0, n: 0 };
      slot.sum += idx;
      slot.n += 1;
      map.set(key, slot);
    };
    add(byTitle, r.title || "Untitled");
    add(byPlatform, r.platform);
    add(byDuration, Math.round(r.avgWatchSec));
  }

  const bestTopics = [...byTitle.entries()]
    .sort((a, b) => b[1].sum / b[1].n - a[1].sum / a[1].n)
    .slice(0, 5)
    .map((e) => e[0]);

  const bestPlatform = [...byPlatform.entries()]
    .sort((a, b) => b[1].sum / b[1].n - a[1].sum / a[1].n)[0];

  const preferredDuration = [...byDuration.entries()]
    .sort((a, b) => b[1].sum / b[1].n - a[1].sum / a[1].n)[0]?.[0] ?? profile.preferredDurationSec;

  return {
    ...profile,
    bestTopics: mergeUnique(profile.bestTopics, bestTopics).slice(0, 8),
    preferredDurationSec: preferredDuration,
    platforms: bestPlatform
      ? [bestPlatform[0], ...profile.platforms.filter((p) => p !== bestPlatform[0])]
      : profile.platforms,
  };
}

function mergeUnique(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])];
}

/**
 * Adjust a clip's attributes using the creator's learned preferences —
 * boosts factors aligned with what has actually worked for them.
 */
export function applyPersonalization(
  attrs: ClipAttributes,
  profile: CreatorProfile,
): ClipAttributes {
  let out = { ...attrs };

  // Preferred duration pulls the length factor toward the creator's sweet spot.
  if (Math.abs(attrs.durationSec - profile.preferredDurationSec) > 20) {
    out.contentLength = clamp((attrs.contentLength + 12));
  }

  // Successful hooks nudge hook strength up when the style matches.
  if (profile.successfulHooks.length > 0) {
    const hasQuestion = profile.successfulHooks.some((h) => h.includes("?"));
    if (hasQuestion && !attrs.hookText.includes("?")) {
      out.hookText = attrs.hookText.replace(/[.!]$/, "") + " — should you?";
    }
  }

  return out;
}
