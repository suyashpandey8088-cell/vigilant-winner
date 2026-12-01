import { useMemo, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  TrendingUp,
  Flame,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Clock,
  Users,
  Gauge,
} from "lucide-react";
import { TREND_TOPICS, filterTrends, hooksFor, NICHE_LABELS, PLATFORM_LABELS, LANGUAGE_LABELS } from "@/engine/topics";
import type { Language, Niche, Platform, TrendTopic } from "@/types";
import { Card, Chip, Segmented, EmptyState, Button } from "@/components/ui";
import { MomentumChart } from "@/components/charts";

const COUNTRIES = ["India", "Global", "United States", "United Kingdom"];
const PERIODS = [
  { value: "7d" as const, label: "7 days" },
  { value: "30d" as const, label: "30 days" },
  { value: "90d" as const, label: "90 days" },
  { value: "all" as const, label: "All time" },
];

export function DiscoverTrends({ onNavigate }: { onNavigate: (p: string) => void }) {
  const [niche, setNiche] = useState<Niche | "all">("all");
  const [country, setCountry] = useState("India");
  const [language, setLanguage] = useState<Language | "all">("all");
  const [platform, setPlatform] = useState<Platform | "all">("all");
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("all");
  const [emerging, setEmerging] = useState<"all" | "emerging" | "established">("all");

  const filtered = useMemo(
    () =>
      filterTrends(TREND_TOPICS, {
        niche,
        country,
        language,
        platform,
        period,
        emerging,
      }),
    [niche, country, language, platform, period, emerging],
  );

  const topMomentum = useMemo(
    () => [...TREND_TOPICS].sort((a, b) => b.momentum - a.momentum).slice(0, 5),
    [],
  );

  return (
    <div className="space-y-6">
      {/* Niche selector */}
      <Card className="p-5">
        <div className="label mb-3">Choose a niche</div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(NICHE_LABELS) as Niche[]).map((n) => (
            <button
              key={n}
              onClick={() => setNiche(n)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                niche === n
                  ? "border-brand-400/50 bg-brand-500/15 text-brand-100 shadow-glow"
                  : "border-white/8 bg-white/[0.02] text-white/55 hover:border-white/15 hover:text-white"
              }`}
            >
              {NICHE_LABELS[n]}
            </button>
          ))}
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select className="select w-auto" value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select className="select w-auto" value={language} onChange={(e) => setLanguage(e.target.value as Language | "all")}>
            <option value="all">All languages</option>
            {(Object.keys(LANGUAGE_LABELS) as Language[]).map((l) => (
              <option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>
            ))}
          </select>
          <select className="select w-auto" value={platform} onChange={(e) => setPlatform(e.target.value as Platform | "all")}>
            <option value="all">All platforms</option>
            {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
              <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
            ))}
          </select>
          <Segmented options={PERIODS} value={period} onChange={setPeriod} />
          <Segmented
            options={[
              { value: "all", label: "All" },
              { value: "emerging", label: "Emerging" },
              { value: "established", label: "Established" },
            ]}
            value={emerging}
            onChange={setEmerging}
          />
          <Button variant="subtle" className="ml-auto text-xs" onClick={() => onNavigate("topics")}>
            <Sparkles size={13} /> Topic ideas
          </Button>
        </div>
      </Card>

      {/* Momentum overview */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="label">Top Momentum Signals</div>
            <h3 className="mt-1 font-display text-lg font-semibold text-white">
              Where conversation is accelerating
            </h3>
          </div>
          <Chip tone="cyan">
            <Flame size={12} /> Directional momentum index
          </Chip>
        </div>
        <div className="mt-3">
          <MomentumChart
            data={topMomentum.map((t) => ({ label: t.name.split(" ").slice(0, 3).join(" "), value: t.momentum }))}
            height={150}
          />
        </div>
      </Card>

      {/* Trend cards */}
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-white">
          Trend Discovery Cards · {filtered.length}
        </h3>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Compass size={22} />}
          title="No trends match these filters"
          description="Try broadening the niche, language or time period."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((t) => (
            <TrendCard key={t.id} topic={t} language={language} />
          ))}
        </div>
      )}

      <Card className="p-4">
        <p className="text-xs text-white/45">
          <Sparkles size={12} className="mr-1 inline text-magenta-300" />
          Trend scores are heuristic directional estimates, not search-volume
          statistics. “Verified” topics reference a cited public source;
          “Estimate” topics are AI-generated directional assessments. Always
          verify figures on the source link.
        </p>
      </Card>
    </div>
  );
}

function TrendCard({ topic, language }: { topic: TrendTopic; language: Language | "all" }) {
  const [open, setOpen] = useState(false);
  const lang: Language = language === "all" ? topic.languages[0] ?? "english" : language;
  const hooks = hooksFor(topic, lang);

  const compTone =
    topic.competition === "low" ? "emerald" : topic.competition === "medium" ? "amber" : "rose";

  return (
    <Card hover className="overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-4 p-5 text-left"
      >
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: `linear-gradient(135deg, hsl(${(topic.trendScore * 3.6) % 360} 65% 20%), hsl(${(topic.trendScore * 3.6 + 40) % 360} 60% 12%))`,
          }}
        >
          <TrendingUp size={20} className="text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Chip tone={topic.kind === "verified" ? "emerald" : "default"}>
              {topic.kind === "verified" ? "Verified source" : "AI estimate"}
            </Chip>
            <Chip tone={compTone as "emerald" | "amber" | "rose"}>
              {topic.competition === "low" ? "Low competition" : topic.competition === "medium" ? "Medium competition" : "High competition"}
            </Chip>
          </div>
          <h3 className="mt-2 font-display text-base font-semibold leading-snug text-white">
            {topic.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-white/50">{topic.explanation}</p>

          <div className="mt-3 grid grid-cols-4 gap-2">
            <MiniStat icon={<Gauge size={12} />} label="Trend" value={topic.trendScore} />
            <MiniStat icon={<Flame size={12} />} label="Momentum" value={`+${topic.momentum}%`} accent="text-cyan-300" />
            <MiniStat icon={<Users size={12} />} label="Interest" value={topic.audienceInterest} />
            <MiniStat icon={<Clock size={12} />} label="Updated" value={relTime(topic.updatedAt)} small />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {topic.formats.slice(0, 3).map((f) => (
              <span key={f} className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-0.5 text-[10px] text-white/55">
                {f}
              </span>
            ))}
          </div>
        </div>
        <ChevronDown
          size={18}
          className={`mt-1 shrink-0 text-white/40 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/8 p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <div className="label mb-2">Why cover it</div>
                  <p className="text-sm text-white/70">{topic.explanation}</p>
                  <div className="label mt-4 mb-2">Suggested hooks · {LANGUAGE_LABELS[lang]}</div>
                  <ol className="space-y-1.5">
                    {hooks.map((h, i) => (
                      <li key={i} className="flex gap-2 text-sm text-white/75">
                        <span className="font-mono text-xs text-brand-300">{i + 1}.</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <div className="label mb-2">Video ideas</div>
                  <ul className="space-y-1.5">
                    {topic.ideas.map((idea, i) => (
                      <li key={i} className="flex gap-2 text-sm text-white/70">
                        <Sparkles size={13} className="mt-1 shrink-0 text-magenta-300" />
                        <span>{idea}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="label mt-4 mb-2">Talking points</div>
                  <ul className="space-y-1">
                    {topic.talkingPoints.slice(0, 4).map((tp, i) => (
                      <li key={i} className="text-xs text-white/55">· {tp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Info label="Suggested duration" value={`${topic.suggestedDurationSec}s`} />
                <Info label="Target audience" value={topic.targetAudience} />
                <Info label="Recommended platform" value={PLATFORM_LABELS[topic.recommendedPlatform]} />
              </div>

              <div className="mt-4">
                <div className="label mb-2">Formats</div>
                <div className="flex flex-wrap gap-1.5">
                  {topic.formats.map((f) => (
                    <Chip key={f} tone="brand">{f}</Chip>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <div className="label mb-2">Sources</div>
                <div className="flex flex-wrap gap-2">
                  {topic.sources.map((s) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/8 bg-white/[0.02] px-2.5 py-1 text-xs text-white/60 hover:border-brand-400/40 hover:text-brand-200"
                    >
                      {s.label} <ExternalLink size={11} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function MiniStat({
  icon,
  label,
  value,
  accent,
  small,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  accent?: string;
  small?: boolean;
}) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] px-2.5 py-1.5">
      <div className="flex items-center gap-1 text-[9px] text-white/40">
        {icon} {label}
      </div>
      <div className={`mt-0.5 ${small ? "text-[10px]" : "text-sm"} font-bold ${accent ?? "text-white"}`}>
        {value}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
      <div className="label">{label}</div>
      <div className="mt-1 text-sm font-medium text-white">{value}</div>
    </div>
  );
}

function relTime(ts: number): string {
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "1d ago";
  return `${days}d ago`;
}
