import { type ReactNode, useEffect, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import clsx from "clsx";

export function Card({
  children,
  className,
  hover,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={clsx(hover ? "card-hover" : "card", className)}>
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="muted text-sm mt-1">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

type BtnVariant = "primary" | "ghost" | "subtle";
export function Button({
  children,
  variant = "ghost",
  className,
  ...props
}: {
  children: ReactNode;
  variant?: BtnVariant;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls =
    variant === "primary"
      ? "btn-primary"
      : variant === "subtle"
        ? "btn-subtle"
        : "btn-ghost";
  return (
    <button className={clsx(cls, className)} {...props}>
      {children}
    </button>
  );
}

export function Chip({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: "default" | "brand" | "cyan" | "amber" | "emerald" | "rose";
  className?: string;
}) {
  const tones: Record<string, string> = {
    default: "border-white/10 text-white/70 bg-white/[0.03]",
    brand: "border-brand-400/30 text-brand-200 bg-brand-500/10",
    cyan: "border-accent-400/30 text-accent-400 bg-accent-500/10",
    amber: "border-amber-400/30 text-amber-300 bg-amber-500/10",
    emerald: "border-emerald-400/30 text-emerald-300 bg-emerald-500/10",
    rose: "border-rose-400/30 text-rose-300 bg-rose-500/10",
  };
  return (
    <span
      className={clsx(
        "chip",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  accent?: string;
}) {
  return (
    <Card hover className="p-4">
      <div className="label">{label}</div>
      <div
        className={clsx(
          "mt-2 font-display text-2xl font-bold tracking-tight",
          accent ?? "text-white",
        )}
      >
        {value}
      </div>
      {sub && <div className="muted mt-1 text-xs">{sub}</div>}
    </Card>
  );
}

export function ProgressBar({
  value,
  className,
  barClassName,
  height = "h-2",
}: {
  value: number;
  className?: string;
  barClassName?: string;
  height?: string;
}) {
  return (
    <div className={clsx("w-full rounded-full bg-white/8", height, className)}>
      <div
        className={clsx(
          "h-full rounded-full bg-gradient-to-r from-brand-400 to-magenta-400 transition-all duration-700",
          barClassName,
        )}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

/** Animated circular score ring with a glowing gradient stroke. */
export function ScoreRing({
  value,
  size = 132,
  stroke = 10,
  label,
  sublabel,
  hex = "#7C82F5",
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  hex?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  const uid = useId();
  const gid = `ring-${uid.replace(/:/g, "")}`;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={hex} />
            <stop offset="100%" stopColor="#E879F9" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${hex}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-white">{Math.round(value)}</span>
        {label && <span className="label mt-0.5">{label}</span>}
        {sublabel && <span className="text-[10px] text-white/40">{sublabel}</span>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-brand-300">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      {description && <p className="muted max-w-sm text-sm">{description}</p>}
      {action}
    </Card>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            className={clsx("card relative z-10 w-full p-6", maxWidth)}
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-xs text-white/40">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-ink-950/50 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
            value === o.value
              ? "bg-gradient-to-r from-brand-500 to-magenta-500 text-white shadow-glow"
              : "text-white/60 hover:text-white hover:bg-white/5",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
