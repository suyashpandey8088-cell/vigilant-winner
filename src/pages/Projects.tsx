import { useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Plus,
  Link2,
  Upload,
  Scissors,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/store";
import type { Niche, Platform } from "@/types";
import { NICHE_LABELS, PLATFORM_LABELS } from "@/engine/topics";
import { recommendForNiche } from "@/engine/topics";
import { TREND_TOPICS } from "@/engine/topics";
import { Card, Button, Modal, Field, Segmented, EmptyState, Chip } from "@/components/ui";
import { ClipCard } from "@/components/ClipCard";

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = (
  Object.keys(PLATFORM_LABELS) as Platform[]
).map((k) => ({ value: k, label: PLATFORM_LABELS[k] }));

export function Projects({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { state, addProject, generateForProject, optimizeClip, deleteClip } = useStore();
  const { projects, clips } = state;

  const [showNew, setShowNew] = useState(false);
  const [genFor, setGenFor] = useState<string | null>(null);

  const projectClips = (id: string) => clips.filter((c) => c.projectId === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-white">
            My Projects
          </h2>
          <p className="muted text-sm">
            Upload a source or paste a URL, then generate optimized clips.
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowNew(true)}>
          <Plus size={15} /> New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={22} />}
          title="No projects yet"
          description="Create your first project by uploading a video or pasting a supported video URL."
          action={
            <Button variant="primary" onClick={() => setShowNew(true)}>
              <Plus size={15} /> New Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {projects.map((proj) => {
            const pcs = projectClips(proj.id);
            const avg =
              pcs.length > 0
                ? Math.round(pcs.reduce((s, c) => s + c.viral.score, 0) / pcs.length)
                : 0;
            return (
              <motion.div key={proj.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Card hover className="flex flex-col p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/30 to-magenta-500/20 text-brand-200">
                        <Scissors size={20} />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">{proj.name}</h3>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-white/45">
                          <span>{NICHE_LABELS[proj.niche]}</span>
                          <span>·</span>
                          <Chip tone="default" className="px-2 py-0">
                            {proj.source === "url" ? <Link2 size={11} /> : <Upload size={11} />}
                            {proj.sourceLabel}
                          </Chip>
                        </div>
                      </div>
                    </div>
                    <Chip tone="brand">{pcs.length} clips</Chip>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <Metric label="Source length" value={`${proj.durationSec}s`} />
                    <Metric label="Avg potential" value={`${avg}/100`} accent="text-emerald-300" />
                    <Metric label="Clips" value={pcs.length} />
                  </div>

                  <div className="mt-5 flex gap-2">
                    <Button
                      variant="primary"
                      className="flex-1 text-xs"
                      onClick={() => setGenFor(proj.id)}
                    >
                      <Sparkles size={14} /> Generate Clips
                    </Button>
                    <Button className="text-xs" onClick={() => onNavigate("clips")}>
                      View clips
                    </Button>
                  </div>

                  {pcs.length > 0 && (
                    <div className="mt-4 space-y-3 border-t border-white/8 pt-4">
                      {pcs.slice(0, 2).map((c) => (
                        <ClipCard key={c.id} clip={c} onOptimize={optimizeClip} onDelete={deleteClip} />
                      ))}
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <NewProjectModal open={showNew} onClose={() => setShowNew(false)} onCreate={addProject} />
      <GenerateModal
        open={!!genFor}
        onClose={() => setGenFor(null)}
        projectId={genFor ?? ""}
        niche={projects.find((p) => p.id === genFor)?.niche ?? "artificial-intelligence"}
        onGenerate={generateForProject}
      />
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="label">{label}</div>
      <div className={`mt-1 font-display text-base font-bold ${accent ?? "text-white"}`}>{value}</div>
    </div>
  );
}

function NewProjectModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, niche: Niche, source: "upload" | "url", label: string, dur: number) => void;
}) {
  const [name, setName] = useState("");
  const [niche, setNiche] = useState<Niche>("artificial-intelligence");
  const [source, setSource] = useState<"upload" | "url">("url");
  const [label, setLabel] = useState("");
  const [dur, setDur] = useState("420");

  const nicheOptions = (Object.keys(NICHE_LABELS) as Niche[]).map((k) => ({
    value: k,
    label: NICHE_LABELS[k],
  }));

  const submit = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), niche, source, label.trim() || "Untitled source", Number(dur) || 300);
    setName("");
    setLabel("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New Project">
      <div className="space-y-4">
        <Field label="Project name">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AI Agents Deep Dive" />
        </Field>
        <Field label="Niche">
          <select className="select" value={niche} onChange={(e) => setNiche(e.target.value as Niche)}>
            {nicheOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Source type">
          <Segmented
            options={[
              { value: "url", label: "Video URL" },
              { value: "upload", label: "Upload" },
            ]}
            value={source}
            onChange={setSource}
          />
        </Field>
        <Field
          label={source === "url" ? "Video URL" : "File reference"}
          hint="Paste a supported video URL, or reference an uploaded file."
        >
          <input
            className="input"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={source === "url" ? "https://…" : "my-video.mp4"}
          />
        </Field>
        <Field label="Source length (seconds)">
          <input className="input" type="number" value={dur} onChange={(e) => setDur(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={!name.trim()}>
            <Plus size={15} /> Create project
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function GenerateModal({
  open,
  onClose,
  projectId,
  niche,
  onGenerate,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  niche: Niche;
  onGenerate: (projectId: string, topic: (typeof TREND_TOPICS)[number], platform: Platform, count: number) => void;
}) {
  const [topicId, setTopicId] = useState(TREND_TOPICS[0].id);
  const [platform, setPlatform] = useState<Platform>("youtube-shorts");
  const [count, setCount] = useState(3);

  const topics = useMemo(() => recommendForNiche(TREND_TOPICS, niche), [niche]);
  const selected = TREND_TOPICS.find((t) => t.id === topicId) ?? TREND_TOPICS[0];

  const submit = () => {
    onGenerate(projectId, selected, platform, count);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Generate Clips" maxWidth="max-w-xl">
      <div className="space-y-4">
        <Field label="Pick a topic to clip from">
          <div className="space-y-2">
            {topics.map((t) => (
              <button
                key={t.id}
                onClick={() => setTopicId(t.id)}
                className={`w-full rounded-xl border p-3 text-left transition-all ${
                  topicId === t.id
                    ? "border-brand-400/50 bg-brand-500/10"
                    : "border-white/8 bg-white/[0.02] hover:border-white/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{t.name}</span>
                  <span className="text-xs text-brand-300">{t.trendScore}/100</span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-white/45">{t.explanation}</p>
              </button>
            ))}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Platform">
            <select className="select" value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
              {PLATFORM_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Number of clips">
            <div className="flex gap-1 rounded-xl border border-white/10 bg-ink-950/50 p-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                    count === n ? "bg-brand-500 text-white" : "text-white/60 hover:text-white"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </Field>
        </div>
        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3 text-xs text-white/50">
          <Sparkles size={13} className="mr-1 inline text-magenta-300" />
          AI will detect viral moments, add subtitles, reframe for{" "}
          {PLATFORM_LABELS[platform]}, and predict each clip’s viral potential.
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>
            <Sparkles size={15} /> Generate {count} clips
          </Button>
        </div>
      </div>
    </Modal>
  );
}
