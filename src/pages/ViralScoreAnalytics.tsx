import { useMemo, type ReactNode } from "react";
import { Gauge, Cpu, ShieldCheck, TrendingUp } from "lucide-react";
import { useStore } from "@/store";
import { CATEGORY_COLORS, CATEGORY_LABELS, CALIBRATION_THRESHOLD } from "@/engine/virality";
import type { ViralFactor } from "@/types";
import { Card, Stat, ScoreRing, Chip, ProgressBar } from "@/components/ui";
import { FactorBars, Sparkline } from "@/components/charts";

const FACTOR_LABEL: Record<ViralFactor, string> = {
  hook: "Hook",
  emotion: "Emotion",
  relatability: "Relatability",
  topicPopularity: "Topic popularity",
  originality: "Originality",
  storytelling: "Storytelling",
  watchTime: "Watch-time",
  replay: "Replay",
  shareability: "Shareability",
  comments: "Comments",
  subtitles: "Subtitles",
  pacing: "Pacing",
  length: "Length",
  platform: "Platform fit",
  trends: "Trends",
};

export function ViralScoreAnalytics() {
  const { state } = useStore();
  const { clips } = state;

  const avg = useMemo(() => {
    if (!clips.length) return 0;
    return Math.round(clips.reduce((s, c) => s + c.viral.score, 0) / clips.length);
  }, [clips]);

  const distribution = useMemo(() => {
    const cats = ["very-high", "high", "moderate", "low"] as const;
    return cats.map((c) => ({
      cat: c,
      count: clips.filter((x) => x.viral.category === c).length,
    }));
  }, [clips]);

  const avgFactors = useMemo(() => {
    if (!clips.length) return [];
    const sums = new Map<ViralFactor, number>();
    for (const c of clips)
      for (const f of c.viral.factors) sums.set(f.factor, (sums.get(f.factor) ?? 0) + f.score);
    return [...sums.entries()]
      .map(([factor, s]) => ({ label: FACTOR_LABEL[factor], score: Math.round(s / clips.length) }))
      .sort((a, b) => b.score - a.score);
  }, [clips]);

  const timeline = useMemo(
    () => [...clips].sort((a, b) => a.createdAt - b.createdAt).map((c) => c.viral.score),
    [clips],
  );

  const sorted = useMemo(
    () => [...clips].sort((a, b) => b.viral.score - a.viral.score),
    [clips],
  );

  const calibrated = state.profile.dataVolume >= CALIBRATION_THRESHOLD;
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[auto_1fr_1fr]">
        <Card className="flex flex-col items-center justify-center gap-3 p-6">
          <ScoreRing value={avg} size={140} stroke={11} />
          <div className="text-center">
            <div className="font-display text-sm font-bold text-white">Average Potential</div>
            <div className="text-xs text-white/45">Across {clips.length} clips</div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="label">Score Distribution</div>
            <Chip tone={calibrated ? "emerald" : "default"}>
              {calibrated ? "Calibrated" : "Heuristic"}
            </Chip>
          </div>
          <div className="mt-4 space-y-3">
            {distribution.map((d) => {
              const pct = clips.length ? (d.count / clips.length) * 100 : 0;
              const col = CATEGORY_COLORS[d.cat];
              return (
                <div key={d.cat}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-white/70">{CATEGORY_LABELS[d.cat]}</span>
                    <span className="text-white/40">{d.count} · {Math.round(pct)}%</span>
                  </div>
                  <ProgressBar value={pct} barClassName={col.bar} />
                </div>
              );
            })}
            {clips.length === 0 && <p className="text-sm text-white/40">No clips to analyze yet.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <div className="label">Score Trend</div>
          <div className="mt-3">
            {timeline.length > 1 ? (
              <Sparkline data={timeline} color="#7C82F5" height={120} />
            ) : (
              <p className="py-20 text-center text-sm text-white/40">
                Scores will plot here as you generate clips.
              </p>
            )}
          </div>
          <div className="mt-2 text-xs text-white/40">
            Latest clip scored {timeline.length ? timeline[timeline.length - 1] : 0}/100
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat
          label="Best Performing Clip"
          value={top ? `${top.viral.score}/100` : "—"}
          sub={top ? top.title : undefined}
          accent="text-emerald-300"
        />
        <Stat
          label="Lowest-Potential Clip"
          value={bottom ? `${bottom.viral.score}/100` : "—"}
          sub={bottom ? "Optimize to improve" : undefined}
          accent="text-amber-300"
        />
      </div>

      <Card className="p-5">
        <div className="label">Average Factor Strengths</div>
        <div className="mt-2 text-xs text-white/45">
          Averaged across all clips — where your content is strongest overall.
        </div>
        <div className="mt-2">
          <FactorBars factors={avgFactors} height={Math.max(200, avgFactors.length * 26)} />
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Cpu size={16} className="text-brand-300" />
          <h3 className="font-display text-lg font-semibold text-white">
            Prediction Engine Status
          </h3>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <EngineStatus
            icon={<ShieldCheck size={18} />}
            label="Confidence"
            value={`${clips.length ? Math.round(clips.reduce((s, c) => s + c.viral.confidence, 0) / clips.length) : 0}%`}
            sub="Model confidence in the score"
          />
          <EngineStatus
            icon={<Gauge size={18} />}
            label="Calibration"
            value={calibrated ? "Enabled" : "Pending"}
            sub={`${state.profile.dataVolume} / ${CALIBRATION_THRESHOLD} records needed`}
          />
          <EngineStatus
            icon={<TrendingUp size={18} />}
            label="Data Volume"
            value={`${state.profile.dataVolume} records`}
            sub="Feeds the learning loop"
          />
        </div>
        <p className="mt-4 rounded-xl border border-white/8 bg-white/[0.02] p-3 text-xs text-white/50">
          Scores are transparent, heuristic Viral Potential Scores — not guaranteed
          outcomes. Calibrated probability estimates appear once you have at least{" "}
          {CALIBRATION_THRESHOLD} real performance records to validate the model.
        </p>
      </Card>
    </div>
  );
}

function EngineStatus({
  icon,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
      <div className="flex items-center gap-2 text-brand-200">{icon}</div>
      <div className="label mt-2">{label}</div>
      <div className="mt-1 font-display text-xl font-bold text-white">{value}</div>
      <div className="mt-0.5 text-xs text-white/40">{sub}</div>
    </div>
  );
}
