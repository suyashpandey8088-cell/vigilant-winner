import { useState } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Sparkles,
  Clock,
  TrendingUp,
  ChevronRight,
  Wand2,
} from "lucide-react";
import type { Clip } from "@/types";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/engine/virality";
import { PLATFORM_LABELS } from "@/engine/topics";
import { Card, Chip, ScoreRing } from "@/components/ui";
import { ClipDetail } from "@/components/ClipDetail";

export function ClipCard({
  clip,
  onOptimize,
  onDelete,
}: {
  clip: Clip;
  onOptimize: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const cat = CATEGORY_COLORS[clip.viral.category];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card hover className="group p-4">
        <div className="flex items-start gap-4">
          {/* Thumbnail */}
          <div
            className="relative flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl"
            style={{
              background: `linear-gradient(135deg, hsl(${clip.thumbnailHue} 70% 22%), hsl(${(clip.thumbnailHue + 40) % 360} 65% 12%))`,
            }}
          >
            <div className="absolute inset-0 bg-grid-faint [background-size:12px_12px] opacity-40" />
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              <Play size={16} className="fill-white text-white" />
            </div>
            <div className="absolute bottom-1 right-1 flex items-center gap-1 rounded-md bg-ink-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              <Clock size={10} /> {clip.durationSec}s
            </div>
            {clip.status === "optimized" && (
              <div className="absolute top-1 left-1 flex items-center gap-1 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                <Sparkles size={10} /> Optimized
              </div>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Chip tone={clip.language === "hindi" ? "amber" : clip.language === "hinglish" ? "cyan" : "default"}>
                {clip.language}
              </Chip>
              <Chip tone="default">{PLATFORM_LABELS[clip.platform]}</Chip>
            </div>
            <h3 className="mt-2 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-white">
              {clip.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs text-white/45">{clip.description}</p>
            <div className="mt-2 flex items-start gap-1.5">
              <Wand2 size={12} className="mt-0.5 shrink-0 text-brand-300/80" />
              <p className="line-clamp-2 text-[11px] leading-snug text-white/40">
                {clip.viralAngle}
              </p>
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-center">
            <ScoreRing value={clip.viral.score} size={64} stroke={6} hex={cat.hex} />
            <span className={`mt-1 text-[10px] font-semibold ${cat.text}`}>
              {CATEGORY_LABELS[clip.viral.category]}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="btn-subtle flex-1 text-xs"
          >
            <TrendingUp size={14} /> Analyze score
          </button>
          <button
            onClick={() => onOptimize(clip.id)}
            className="btn-primary flex-1 text-xs"
          >
            <Sparkles size={14} /> Optimize This Clip
          </button>
          <button
            onClick={() => onDelete?.(clip.id)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/8 text-white/30 hover:border-rose-400/40 hover:text-rose-300"
            aria-label="Delete clip"
          >
            <ChevronRight size={16} className="-rotate-90" />
          </button>
        </div>
      </Card>

      <ClipDetail
        open={open}
        onClose={() => setOpen(false)}
        clip={clip}
        onOptimize={onOptimize}
      />
    </motion.div>
  );
}
