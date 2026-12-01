// ---------------------------------------------------------------------------
// Clip Export — workflow step 12 ("User exports the clips")
//
// Produces downloadable clip plans in three formats:
//   - JSON: full structured plan (scores, factors, angles, captions, hashtags)
//   - CSV:  flat table for spreadsheets / dashboards
//   - MD:   a human-readable, shareable clip brief
//
// Everything is derived from the in-app data; nothing is invented.
// ---------------------------------------------------------------------------

import type {
  Clip,
  CreatorProfile,
  PerformanceRecord,
  PostingRecommendation,
} from "@/types";
import { CATEGORY_LABELS } from "./virality";
import { PLATFORM_LABELS } from "./topics";

export interface ExportRow {
  title: string;
  platform: string;
  durationSec: number;
  language: string;
  viralScore: number;
  category: string;
  hookStrength: number;
  retention: number;
  shareability: number;
  topicTrend: number;
  platformFit: number;
  confidence: number;
  viralAngle: string;
  caption: string;
  hashtags: string;
  improvements: string;
}

function factorOf(clip: Clip, factor: string): number {
  return clip.viral.factors.find((f) => f.factor === factor)?.score ?? 0;
}

export function clipToRow(clip: Clip): ExportRow {
  return {
    title: clip.title,
    platform: PLATFORM_LABELS[clip.platform],
    durationSec: clip.durationSec,
    language: clip.language,
    viralScore: clip.viral.score,
    category: CATEGORY_LABELS[clip.viral.category],
    hookStrength: factorOf(clip, "hook"),
    retention: factorOf(clip, "watchTime"),
    shareability: factorOf(clip, "shareability"),
    topicTrend: factorOf(clip, "trends"),
    platformFit: factorOf(clip, "platform"),
    confidence: clip.viral.confidence,
    viralAngle: clip.viralAngle,
    caption: clip.suggestedCaption,
    hashtags: clip.hashtags.join(" "),
    improvements: clip.viral.improvements.join(" | "),
  };
}

/** Build the full structured export object. */
export function buildClipExport(
  clips: Clip[],
  profile: CreatorProfile,
  recs: PostingRecommendation[],
  performance: PerformanceRecord[],
) {
  return {
    exportedAt: new Date().toISOString(),
    creator: {
      niche: profile.nicheLabel,
      platforms: profile.platforms.map((p) => PLATFORM_LABELS[p]),
      audienceLocation: profile.audienceLocation,
      audienceLanguage: profile.audienceLanguage,
      preferredDurationSec: profile.preferredDurationSec,
      dataVolume: profile.dataVolume,
    },
    predictionNote:
      "Viral Potential Scores are heuristic, directional estimates — not guaranteed outcomes.",
    clips: clips.map((c) => {
      const row = clipToRow(c);
      return {
        id: c.id,
        title: row.title,
        platform: row.platform,
        durationSec: row.durationSec,
        language: row.language,
        viral: {
          score: row.viralScore,
          category: row.category,
          calibrated: c.viral.calibrated,
          confidence: row.confidence,
          hookStrength: row.hookStrength,
          retentionPotential: row.retention,
          shareability: row.shareability,
          topicTrend: row.topicTrend,
          platformFit: row.platformFit,
          explanation: c.viral.explanation,
          improvements: c.viral.improvements,
          factors: c.viral.factors,
        },
        growthAssets: {
          viralAngle: row.viralAngle,
          suggestedCaption: row.caption,
          hashtags: c.hashtags,
        },
      };
    }),
    postingRecommendations: recs.map((r) => ({
      platform: PLATFORM_LABELS[r.platform],
      primary: `${r.primaryDay}, ${r.primaryTime}`,
      alternatives: r.alternatives,
      confidence: r.confidence,
      basis: r.basis,
      explanation: r.explanation,
    })),
    performanceRecordCount: performance.length,
  };
}

function csvEscape(v: string | number): string {
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Build a CSV string from the clips. */
export function buildClipCSV(clips: Clip[]): string {
  const headers: (keyof ExportRow)[] = [
    "title",
    "platform",
    "durationSec",
    "language",
    "viralScore",
    "category",
    "hookStrength",
    "retention",
    "shareability",
    "topicTrend",
    "platformFit",
    "confidence",
    "viralAngle",
    "caption",
    "hashtags",
    "improvements",
  ];
  const rows = clips.map(clipToRow);
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(",")),
  ];
  // Prepend a UTF-8 BOM so spreadsheet apps detect encoding correctly.
  return "﻿" + lines.join("\n");
}

/** Build a readable Markdown clip brief. */
export function buildClipMarkdown(
  clips: Clip[],
  profile: CreatorProfile,
  recs: PostingRecommendation[],
): string {
  const lines: string[] = [];
  lines.push(`# ClipForge AI — Clip Plan`);
  lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push("");
  lines.push(`**Creator niche:** ${profile.nicheLabel}  ·  **Audience:** ${profile.audienceLocation} (${profile.audienceLanguage})`);
  lines.push("");
  lines.push(
    "> Viral Potential Scores are heuristic, directional estimates — not guaranteed outcomes.",
  );
  lines.push("");
  lines.push(`## Clips (${clips.length})`);
  lines.push("");

  const sorted = [...clips].sort((a, b) => b.viral.score - a.viral.score);
  sorted.forEach((c, i) => {
    lines.push(`### ${i + 1}. ${c.title}`);
    lines.push("");
    lines.push(
      `**Score:** ${c.viral.score}/100 — ${CATEGORY_LABELS[c.viral.category]}  ·  ` +
        `${PLATFORM_LABELS[c.platform]}  ·  ${c.durationSec}s  ·  ${c.language}`,
    );
    lines.push("");
    lines.push(`**Viral angle:** ${c.viralAngle}`);
    lines.push("");
    lines.push(`**Suggested caption:** "${c.suggestedCaption}"`);
    lines.push("");
    lines.push(`**Hashtags:** ${c.hashtags.join(" ")}`);
    lines.push("");
    lines.push(`**AI explanation:** ${c.viral.explanation}`);
    lines.push("");
    lines.push("**Improvements:**");
    for (const im of c.viral.improvements) lines.push(`- ${im}`);
    lines.push("");
  });

  lines.push("## Recommended posting times");
  lines.push("");
  for (const r of recs) {
    lines.push(
      `- **${PLATFORM_LABELS[r.platform]}:** ${r.primaryDay}, ${r.primaryTime} ` +
        `(${r.basis === "personalized" ? "personalized" : "general hypothesis"})`,
    );
  }
  lines.push("");
  return lines.join("\n");
}

/** Trigger a browser download for a string payload. */
export function downloadText(
  filename: string,
  text: string,
  mime: string,
): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJSON(filename: string, data: unknown): void {
  downloadText(filename, JSON.stringify(data, null, 2), "application/json");
}
