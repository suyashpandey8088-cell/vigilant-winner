import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Plus,
  Trash2,
  ExternalLink,
  TrendingUp,
  Repeat,
  Zap,
  Lightbulb,
  ShieldCheck,
  Calendar,
  MessageSquare,
} from "lucide-react";
import { useStore } from "@/store";
import { analyzeCompetitor } from "@/engine/competitor";
import { NICHE_LABELS } from "@/engine/topics";
import type { Competitor, Niche } from "@/types";
import { Card, Chip, Button, Modal, Field, EmptyState } from "@/components/ui";

export function CompetitorIntelligence() {
  const { state, addCompetitor, deleteCompetitor } = useStore();
  const { competitors } = state;
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = (url: string, name: string, niche: Niche) => {
    const c = analyzeCompetitor({ url, name, niche });
    addCompetitor(c);
  };

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden p-6">
        <div className="absolute inset-0 bg-radial-brand opacity-40" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <Chip tone="brand">
              <Users size={13} /> Public signals only
            </Chip>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white">
              Competitor & Niche Intelligence
            </h2>
            <p className="mt-1 max-w-lg text-sm text-white/55">
              Enter a public creator or channel URL to analyze accessible public
              content and discover content opportunities you haven't explored.
            </p>
          </div>
          <Button variant="primary" onClick={() => setShowAdd(true)}>
            <Plus size={15} /> Analyze competitor
          </Button>
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex items-center gap-2 text-xs text-amber-200/70">
          <ShieldCheck size={14} className="shrink-0" />
          <span>
            Analysis uses only publicly accessible content and signals. No private
            analytics or behind-the-login metrics are ever accessed. Verify
            figures on the source.
          </span>
        </div>
      </Card>

      {competitors.length === 0 ? (
        <EmptyState
          icon={<Users size={22} />}
          title="No competitors analyzed yet"
          description="Add a public creator or channel URL to surface themes, formats, hooks and content gaps."
          action={
            <Button variant="primary" onClick={() => setShowAdd(true)}>
              <Plus size={15} /> Analyze competitor
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {competitors.map((c, i) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <CompetitorCard competitor={c} onDelete={() => deleteCompetitor(c.id)} />
            </motion.div>
          ))}
        </div>
      )}

      <AddCompetitorModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={handleAdd} />
    </div>
  );
}

function CompetitorCard({ competitor: c, onDelete }: { competitor: Competitor; onDelete: () => void }) {
  return (
    <Card hover className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/30 to-magenta-500/20 text-brand-200">
            <Users size={20} />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-white">{c.name}</h3>
            <a
              href={c.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-white/45 hover:text-brand-200"
            >
              {c.url.replace(/^https?:\/\//, "").slice(0, 32)} <ExternalLink size={11} />
            </a>
          </div>
        </div>
        <button onClick={onDelete} className="text-white/30 hover:text-rose-300">
          <Trash2 size={16} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Chip tone="default">{NICHE_LABELS[c.niche]}</Chip>
        <Chip tone="default"><Calendar size={11} /> {c.frequency}</Chip>
        <Chip tone="cyan"><MessageSquare size={11} /> {c.publicEngagement}</Chip>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Block icon={<TrendingUp size={14} />} label="Content themes">
          <div className="flex flex-wrap gap-1.5">
            {c.themes.map((t) => (
              <span key={t} className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-0.5 text-[11px] text-white/70">{t}</span>
            ))}
          </div>
        </Block>
        <Block icon={<Repeat size={14} />} label="Recurring formats">
          <div className="flex flex-wrap gap-1.5">
            {c.recurringFormats.map((t) => (
              <span key={t} className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-0.5 text-[11px] text-white/70">{t}</span>
            ))}
          </div>
        </Block>
      </div>

      <div className="mt-3">
        <Block icon={<Zap size={14} />} label="Common hooks">
          <ul className="space-y-1">
            {c.commonHooks.map((h, i) => (
              <li key={i} className="text-xs text-white/65">· {h}</li>
            ))}
          </ul>
        </Block>
      </div>

      <div className="mt-3">
        <Block icon={<TrendingUp size={14} />} label="Topics receiving attention">
          <ul className="space-y-1">
            {c.attentionTopics.map((t, i) => (
              <li key={i} className="text-xs text-white/65">· {t}</li>
            ))}
          </ul>
        </Block>
      </div>

      <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3">
        <div className="flex items-center gap-1.5 text-emerald-300">
          <Lightbulb size={14} />
          <span className="text-xs font-semibold">Recommended content opportunities</span>
        </div>
        <ul className="mt-2 space-y-1.5">
          {c.opportunities.map((o, i) => (
            <li key={i} className="flex gap-1.5 text-xs text-white/70">
              <span className="text-emerald-400/60">▸</span>
              <span>{o}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3 text-[10px] leading-snug text-white/35">{c.note}</p>
    </Card>
  );
}

function Block({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/45">
        {icon} {label}
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function AddCompetitorModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (url: string, name: string, niche: Niche) => void;
}) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [niche, setNiche] = useState<Niche>("artificial-intelligence");

  const submit = () => {
    if (!url.trim()) return;
    onAdd(url.trim(), name.trim(), niche);
    setUrl("");
    setName("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Analyze Competitor">
      <div className="space-y-4">
        <Field label="Public creator / channel URL">
          <input
            className="input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://youtube.com/@channel or https://instagram.com/handle"
          />
        </Field>
        <Field label="Name (optional)">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Display name" />
        </Field>
        <Field label="Niche">
          <select className="select" value={niche} onChange={(e) => setNiche(e.target.value as Niche)}>
            {(Object.keys(NICHE_LABELS) as Niche[]).map((k) => (
              <option key={k} value={k}>{NICHE_LABELS[k]}</option>
            ))}
          </select>
        </Field>
        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3 text-xs text-white/50">
          <ShieldCheck size={13} className="mr-1 inline text-amber-300" />
          Only publicly accessible information will be analyzed. No private
          analytics are accessed.
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={!url.trim()}>
            <Plus size={15} /> Analyze
          </Button>
        </div>
      </div>
    </Modal>
  );
}
