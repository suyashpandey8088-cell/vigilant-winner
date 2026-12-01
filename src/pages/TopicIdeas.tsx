import { useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Lightbulb,
  MessageSquare,
  Clock,
  Users,
  Monitor,
  Wand2,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/store";
import { TREND_TOPICS, recommendForNiche, hooksFor, PLATFORM_LABELS, LANGUAGE_LABELS } from "@/engine/topics";
import type { Language } from "@/types";
import { Card, Chip, Segmented, Button } from "@/components/ui";

export function TopicIdeas({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { state } = useStore();
  const [lang, setLang] = useState<Language>("english");

  const ideas = useMemo(
    () => recommendForNiche(TREND_TOPICS, state.profile.niche),
    [state.profile.niche],
  );

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-radial-brand opacity-50" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <Chip tone="brand">
              <Lightbulb size={13} /> AI-generated content ideas
            </Chip>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white">
              Topic Ideas for {state.profile.nicheLabel}
            </h2>
            <p className="mt-1 max-w-lg text-sm text-white/55">
              Curated, ready-to-make content briefs — each with ideas, hooks,
              talking points and a recommended platform.
            </p>
          </div>
          <div>
            <div className="label mb-2">Opening language</div>
            <Segmented
              options={[
                { value: "english", label: "English" },
                { value: "hindi", label: "Hindi" },
                { value: "hinglish", label: "Hinglish" },
              ]}
              value={lang}
              onChange={setLang}
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        {ideas.map((topic, i) => (
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <IdeaCard topic={topic} lang={lang} onUse={() => onNavigate("projects")} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function IdeaCard({
  topic,
  lang,
  onUse,
}: {
  topic: (typeof TREND_TOPICS)[number];
  lang: Language;
  onUse: () => void;
}) {
  const hooks = hooksFor(topic, lang);
  const caption = hooks[0];

  return (
    <Card hover className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Chip tone="brand">
            <TrendingUp size={12} /> {topic.trendScore}/100 trend
          </Chip>
          <Chip tone="default">{topic.kind === "verified" ? "Verified" : "AI estimate"}</Chip>
        </div>
        <span className="font-mono text-xs text-white/40">{topic.id.replace("t-", "")}</span>
      </div>

      <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white">
        {topic.name}
      </h3>
      <p className="mt-1 text-sm text-white/55">{topic.explanation}</p>

      <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.02] p-3">
        <div className="flex items-center gap-2 text-magenta-300">
          <Wand2 size={13} />
          <span className="text-xs font-semibold">Suggested caption</span>
        </div>
        <p className="mt-1 text-sm text-white/80">“{caption}”</p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Brief icon={<Clock size={14} />} label="Duration" value={`${topic.suggestedDurationSec}s`} />
        <Brief icon={<Users size={14} />} label="Audience" value={topic.targetAudience.split(",")[0]} />
        <Brief icon={<Monitor size={14} />} label="Platform" value={PLATFORM_LABELS[topic.recommendedPlatform]} />
      </div>

      <div className="mt-4">
        <div className="label mb-2">Five video ideas</div>
        <ol className="space-y-1.5">
          {topic.ideas.map((idea, i) => (
            <li key={i} className="flex gap-2 text-sm text-white/75">
              <span className="font-mono text-xs text-brand-300">{i + 1}</span>
              <span>{idea}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4">
        <div className="label mb-2">Five opening hooks · {LANGUAGE_LABELS[lang]}</div>
        <ol className="space-y-1.5">
          {hooks.map((h, i) => (
            <li key={i} className="flex gap-2 text-sm text-white/75">
              <MessageSquare size={13} className="mt-1 shrink-0 text-cyan-300" />
              <span>{h}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4">
        <div className="label mb-2">Talking points</div>
        <ul className="flex flex-wrap gap-1.5">
          {topic.talkingPoints.map((tp, i) => (
            <span key={i} className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-0.5 text-[11px] text-white/60">
              {tp}
            </span>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex gap-2">
        <Button variant="primary" className="flex-1 text-xs" onClick={onUse}>
          <Wand2 size={14} /> Use this topic
        </Button>
        <Button className="text-xs" onClick={() => onUse()}>
          View in Discover Trends
        </Button>
      </div>
    </Card>
  );
}

function Brief({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
      <div className="flex items-center gap-1.5 text-white/40">
        {icon}
        <span className="text-[10px] font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-1 text-sm font-medium text-white">{value}</div>
    </div>
  );
}

