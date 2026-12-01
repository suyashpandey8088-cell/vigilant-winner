import {
  LayoutDashboard,
  FolderKanban,
  Scissors,
  Gauge,
  Compass,
  Lightbulb,
  CalendarDays,
  BarChart3,
  Users,
  Settings,
  Flame,
  type LucideIcon,
} from "lucide-react";
import clsx from "clsx";
import { motion } from "framer-motion";

export type PageId =
  | "overview"
  | "projects"
  | "clips"
  | "viral"
  | "trends"
  | "topics"
  | "calendar"
  | "performance"
  | "competitor"
  | "settings";

interface NavItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
}

const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "projects", label: "My Projects", icon: FolderKanban },
      { id: "clips", label: "Generated Clips", icon: Scissors },
    ],
  },
  {
    title: "Viral Intelligence",
    items: [
      { id: "viral", label: "Viral Score Analytics", icon: Gauge },
      { id: "trends", label: "Discover Trends", icon: Compass },
      { id: "topics", label: "Topic Ideas", icon: Lightbulb },
    ],
  },
  {
    title: "Growth",
    items: [
      { id: "calendar", label: "Smart Posting Calendar", icon: CalendarDays },
      { id: "performance", label: "Performance Analytics", icon: BarChart3 },
      { id: "competitor", label: "Competitor Intelligence", icon: Users },
    ],
  },
  {
    title: "System",
    items: [{ id: "settings", label: "Settings", icon: Settings }],
  },
];

export function Sidebar({
  current,
  onNavigate,
}: {
  current: PageId;
  onNavigate: (p: PageId) => void;
}) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/8 bg-ink-900/60 backdrop-blur">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-magenta-500 shadow-glow">
          <Flame size={20} className="text-white" />
        </div>
        <div>
          <div className="font-display text-[15px] font-extrabold leading-none tracking-tight">
            ClipForge
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Viral AI
          </div>
        </div>
      </div>

      <nav className="scroll-area flex-1 overflow-y-auto px-3 pb-4">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-5">
            <div className="px-3 pb-2 label">{group.title}</div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = current === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={clsx(
                      "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active ? "text-white" : "text-white/55 hover:text-white/85",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/20 to-magenta-500/15 ring-1 ring-brand-400/30"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <Icon
                      size={17}
                      className={clsx(
                        "relative z-10 shrink-0 transition-colors",
                        active ? "text-brand-300" : "text-white/40 group-hover:text-white/70",
                      )}
                    />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="m-3 rounded-xl border border-white/8 bg-gradient-to-br from-brand-500/10 to-magenta-500/5 p-4">
        <div className="flex items-center gap-2 text-brand-200">
          <Flame size={15} />
          <span className="text-xs font-semibold">Prediction Engine</span>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-white/50">
          Directional Viral Potential Scores. Calibration activates as you add
          real performance data.
        </p>
      </div>
    </aside>
  );
}
