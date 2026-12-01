import { type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export function Topbar({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-white/8 bg-ink-900/40 px-7 py-4 backdrop-blur">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300/80"
          >
            ClipForge AI
          </motion.div>
          <span className="text-white/20">/</span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
            {title}
          </span>
        </div>
        <h1 className="mt-1 truncate font-display text-2xl font-bold tracking-tight text-white">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 truncate text-sm text-white/50">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {right}
        <div className="hidden items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 sm:flex">
          <Sparkles size={14} className="text-magenta-400" />
          <span className="text-xs font-medium text-white/70">
            Heuristic engine
          </span>
        </div>
      </div>
    </header>
  );
}
