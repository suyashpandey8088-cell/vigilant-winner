import { motion } from "framer-motion";
import {
  Zap,
  Eye,
  Share2,
  TrendingUp,
  Cpu,
  ShieldCheck,
  Sparkles,
  Lightbulb,
  CheckCircle2,
  Download,
  FileJson,
  Hash,
  Wand2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Clip, ViralFactor } from "@/types";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/engine/virality";
import { PLATFORM_LABELS } from "@/engine/topics";
import {
  buildClipCSV,
  downloadJSON,
  downloadText,
  clipToRow,
} from "@/engine/export";
import { Card, Modal, ScoreRing, ProgressBar, Button, Chip } from "@/components/ui";
import { FactorBars } from "@/components/charts";

function factor(clip: Clip, f: ViralFactor): number {
  return clip.viral.factors.find((x) => x.factor === f)?.score ?? 0;
}

const METRICS: {
  icon: LucideIcon;
  label: string;
  value: (c: Clip) => number;
  color: string;
}[] = [
  { icon: Zap, label: "Hook Strength", value: (c) => factor(c, "hook"), color: "#7C82F5" },
  { icon: Eye, label: "Retention Potential", value: (c) => factor(c, "watchTime"), color: "#22D3EE" },
  { icon: Share2, label: "Shareability", value: (c) => factor(c, "shareability"), color: "#E879F9" },
  { icon: TrendingUp, label: "Topic Trend", value: (c) => factor(c, "trends"), color: "#34D399" },
  { icon: Cpu, label: "Platform Fit", value: (c) => factor(c, "platform"), color: "#FBBF24" },
  { icon: ShieldCheck, label: "Confidence", value: (c) => c.viral.confidence, color: "#A2A9FF" },
];

export function ClipDetail({
  open,
  onClose,
  clip,
  onOptimize,
}: {
  open: boolean;
  onClose: () => void;
  clip: Clip;
  onOptimize: (id: string) => void;
}) {
  const cat = CATEGORY_COLORS[clip.viral.category];
  const before = clip.viral.score;
  const factorsForChart = clip.viral.factors.map((f) => ({ label: f.label, score: f.score }));

  return (
    <Modal open={open} onClose={onClose} title="Viral Prediction" maxWidth="max-w-3xl">
      <div className="scroll-area max-h-[75vh] overflow-y-auto pr-1">
        <div className="grid gap-5 md:grid-cols-[auto_1fr]">
          {/* Score column */}
          <Card className="flex flex-col items-center gap-3 p-6">
            <ScoreRing value={clip.viral.score} size={150} stroke={11} hex={cat.hex} />
            <Chip tone={clip.viral.calibrated ? "emerald" : "default"}>
              {clip.viral.calibrated ? "Calibrated probability" : "Viral Potential Score"}
            </Chip>
            <div className="text-center">
              <div className={`font-display text-sm font-bold ${cat.text}`}>
                {CATEGORY_LABELS[clip.viral.category]}
              </div>
              <div className="mt-1 text-xs text-white/45">
                {clip.viral.calibrated
                  ? "Based on validated historical data."
                  : "Heuristic directional estimate — add real performance data to enable calibration."}
              </div>
            </div>
            {clip.viral.predictedEngagement && (
              <div className="w-full rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3 text-center">
                <div className="label">Predicted Engagement</div>
                <div className="mt-1 font-display text-lg font-bold text-emerald-300">
                  {clip.viral.predictedEngagement.min.toLocaleString()} –{" "}
                  {clip.viral.predictedEngagement.max.toLocaleString()}
                </div>
                <div className="text-[10px] text-white/40">Calibrated estimate</div>
              </div>
            )}
            <Button variant="primary" className="w-full" onClick={() => onOptimize(clip.id)}>
              <Sparkles size={15} /> Optimize This Clip
            </Button>
            <div className="w-full grid grid-cols-2 gap-2">
              <Button
                className="w-full text-[11px]"
                onClick={() =>
                  downloadJSON(`clip-${clip.id}.json`, { clip: clipToRow(clip) })
                }
              >
                <FileJson size={13} /> JSON
              </Button>
              <Button
                className="w-full text-[11px]"
                onClick={() =>
                  downloadText(`clip-${clip.id}.csv`, buildClipCSV([clip]), "text/csv")
                }
              >
                <Download size={13} /> CSV
              </Button>
            </div>
          </Card>

          {/* Analysis column */}
          <div className="space-y-4">
            <Card className="p-4">
              <div className="label mb-2">AI Explanation</div>
              <p className="text-sm leading-relaxed text-white/75">
                {clip.viral.explanation}
              </p>
            </Card>

            <div>
              <div className="label mb-2">Score Breakdown</div>
              <div className="grid grid-cols-2 gap-2">
                {METRICS.map((m) => {
                  const Icon = m.icon;
                  const v = m.value(clip);
                  return (
                    <Card key={m.label} className="p-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-lg"
                          style={{ background: `${m.color}1a`, color: m.color }}
                        >
                          <Icon size={14} />
                        </span>
                        <span className="text-xs font-medium text-white/70">{m.label}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-display text-lg font-bold text-white">{Math.round(v)}</span>
                      </div>
                      <ProgressBar
                        value={v}
                        height="h-1.5"
                        className="mt-2"
                        barClassName=""
                      />
                      <div
                        className="mt-1.5 h-1.5 w-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${m.color}00, ${m.color})`,
                          width: `${v}%`,
                        }}
                      />
                    </Card>
                  );
                })}
              </div>
            </div>

            <Card className="p-4">
              <div className="label mb-2">How to Improve</div>
              <ul className="space-y-2">
                {clip.viral.improvements.map((im, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex gap-2.5 text-sm text-white/75"
                  >
                    <Lightbulb size={15} className="mt-0.5 shrink-0 text-amber-300" />
                    <span>{im}</span>
                  </motion.li>
                ))}
              </ul>
            </Card>

            <Card className="p-4">
              <div className="label mb-2">Viral Angle & Growth Assets</div>
              <div className="flex items-start gap-2.5 rounded-xl border border-brand-400/20 bg-brand-500/5 p-3">
                <Wand2 size={15} className="mt-0.5 shrink-0 text-brand-300" />
                <p className="text-sm text-white/75">{clip.viralAngle}</p>
              </div>
              <div className="mt-3">
                <div className="label mb-1">Suggested caption</div>
                <p className="rounded-lg border border-white/8 bg-white/[0.02] p-2.5 text-sm text-white/80">
                  “{clip.suggestedCaption}”
                </p>
              </div>
              <div className="mt-3">
                <div className="label mb-1">Hashtags</div>
                <div className="flex flex-wrap gap-1.5">
                  {clip.hashtags.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 rounded-md border border-cyan-400/25 bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-200"
                    >
                      <Hash size={10} /> {h}
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="label mb-2">All Factor Scores</div>
              <FactorBars factors={factorsForChart} height={240} />
            </Card>

            <div className="flex items-center gap-2 text-xs text-white/40">
              <CheckCircle2 size={13} className="text-emerald-400" />
              <span>
                Platform: {PLATFORM_LABELS[clip.platform]} · {clip.durationSec}s ·{" "}
                {clip.subtitleStyle} subtitles · Score before optimize: {before}/100
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
