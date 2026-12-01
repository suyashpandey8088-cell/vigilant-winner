import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
  Upload,
  Wand2,
} from "lucide-react";
import { useStore } from "@/store";
import { Card, Stat, Button, ProgressBar, Chip } from "@/components/ui";
import { ClipCard } from "@/components/ClipCard";
import { PLATFORM_LABELS } from "@/engine/topics";
import { CATEGORY_COLORS } from "@/engine/virality";

const WORKFLOW = [
  "Upload video or URL",
  "AI analyzes the source",
  "Detects viral moments",
  "Generates multiple clips",
  "Adds multilingual subtitles",
  "Reframes for platforms",
  "Predicts viral potential",
  "Explains & suggests improvements",
  "Recommends trending topics",
  "Generates ideas & hooks",
  "Recommends posting schedule",
  "Exports the clips",
  "Performance feeds back",
];

export function Overview({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { state, optimizeClip, deleteClip } = useStore();
  const { clips, projects, calendar, profile } = state;

  const avgScore = useMemo(() => {
    if (!clips.length) return 0;
    return Math.round(clips.reduce((s, c) => s + c.viral.score, 0) / clips.length);
  }, [clips]);

  const topClips = useMemo(
    () => [...clips].sort((a, b) => b.viral.score - a.viral.score).slice(0, 3),
    [clips],
  );

  const upcoming = useMemo(
    () =>
      [...calendar]
        .filter((p) => p.status === "planned")
        .sort((a, b) => (a.date < b.date ? -1 : 1))
        .slice(0, 3),
    [calendar],
  );

  const veryHigh = clips.filter((c) => c.viral.score >= 76).length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card className="relative overflow-hidden p-6 lg:p-8">
        <div className="absolute inset-0 bg-radial-brand opacity-70" />
        <div className="absolute inset-0 bg-grid-faint [background-size:32px_32px] opacity-30" />
        <div className="relative">
          <Chip tone="brand">
            <Flame size={13} /> Clipping Studio + Content Strategist
          </Chip>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white lg:text-4xl">
            Clip any niche into{" "}
            <span className="text-gradient">performing</span> content, then grow
            with data-driven intelligence.
          </h2>
          <p className="mt-3 max-w-xl text-sm text-white/60">
            One platform to clip, predict, schedule and learn across every niche —
            every clip gets a transparent Viral Potential Score and a clear path
            to improve it.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => onNavigate("projects")}>
              <Upload size={15} /> Start a new project
            </Button>
            <Button onClick={() => onNavigate("trends")}>
              <TrendingUp size={15} /> Discover trends
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Generated Clips"
          value={clips.length}
          sub={`${projects.length} active projects`}
          accent="text-brand-300"
        />
        <Stat
          label="Avg Viral Potential"
          value={`${avgScore}/100`}
          sub={`${veryHigh} clips in very-high range`}
          accent="text-emerald-300"
        />
        <Stat
          label="Scheduled Posts"
          value={calendar.filter((p) => p.status === "planned").length}
          sub="On the smart calendar"
          accent="text-cyan-300"
        />
        <Stat
          label="Performance Records"
          value={state.performance.length}
          sub={
            profile.dataVolume >= 15
              ? "Calibration enabled"
              : "Calibration pending data"
          }
          accent="text-magenta-300"
        />
      </div>

      {/* Workflow */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              End-to-End Workflow
            </h3>
            <p className="text-xs text-white/50">
              From source to learning — fully connected.
            </p>
          </div>
          <Chip tone="default">
            <Sparkles size={13} /> {WORKFLOW.length} steps
          </Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          {WORKFLOW.map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-2"
            >
              <span className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/70">
                <span className="font-mono text-[10px] text-brand-300">{i + 1}</span>
                {step}
              </span>
              {i < WORKFLOW.length - 1 && (
                <ArrowUpRight size={14} className="text-white/25" />
              )}
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Top clips + upcoming */}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-white">
              Highest-Potential Clips
            </h3>
            <Button variant="subtle" className="text-xs" onClick={() => onNavigate("clips")}>
              View all
            </Button>
          </div>
          <div className="space-y-3">
            {topClips.length === 0 && (
              <Card className="p-6 text-center text-sm text-white/50">
                No clips yet. Start a project to generate your first clips.
              </Card>
            )}
            {topClips.map((c) => (
              <ClipCard key={c.id} clip={c} onOptimize={optimizeClip} onDelete={deleteClip} />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="mb-3 font-display text-lg font-semibold text-white">
              Upcoming Posts
            </h3>
          </div>
          {upcoming.length === 0 && (
            <Card className="p-6 text-center text-sm text-white/50">
              No scheduled posts. Add posts from the Smart Posting Calendar.
            </Card>
          )}
          {upcoming.map((p) => {
            const cat = CATEGORY_COLORS.high;
            return (
              <Card key={p.id} hover className="p-4">
                <div className="flex items-center justify-between">
                  <Chip tone="cyan">{PLATFORM_LABELS[p.platform]}</Chip>
                  <span className="font-mono text-xs text-white/50">{p.time}</span>
                </div>
                <div className="mt-2 font-display text-sm font-semibold text-white">
                  {p.topic || "Untitled post"}
                </div>
                <div className="mt-2 text-xs text-white/45">{p.date}</div>
                <div className="mt-2">
                  <ProgressBar value={70} height="h-1" barClassName={cat.bar} />
                </div>
              </Card>
            );
          })}

          <Card className="p-5">
            <div className="flex items-center gap-2 text-brand-200">
              <Wand2 size={15} />
              <span className="text-xs font-semibold">Growth tips</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-white/60">
              <li>· Connect accounts or enter real performance data to enable calibrated scores.</li>
              <li>· Use “Optimize This Clip” on any clip to lift its score.</li>
              <li>· Check Discover Trends weekly for fresh topic opportunities.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
