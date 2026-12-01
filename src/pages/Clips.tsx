import { useMemo, useState } from "react";
import { Scissors, Search, TrendingUp, Download, FileJson, FileText, FileSpreadsheet } from "lucide-react";
import { useStore } from "@/store";
import type { PerformanceCategory, Platform } from "@/types";
import { PLATFORM_LABELS } from "@/engine/topics";
import { recommendPostingTimes } from "@/engine/posting";
import { deriveHistoricalBuckets } from "@/engine/learning";
import {
  buildClipExport,
  buildClipCSV,
  buildClipMarkdown,
  downloadJSON,
  downloadText,
} from "@/engine/export";
import { Card, Button, EmptyState, Segmented, Stat } from "@/components/ui";
import { ClipCard } from "@/components/ClipCard";

const CAT_OPTIONS: { value: PerformanceCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "very-high", label: "Very high" },
  { value: "high", label: "High" },
  { value: "moderate", label: "Moderate" },
  { value: "low", label: "Low" },
];

export function Clips() {
  const { state, optimizeClip, deleteClip } = useStore();
  const { clips } = state;

  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<Platform | "all">("all");
  const [cat, setCat] = useState<PerformanceCategory | "all">("all");

  const filtered = useMemo(() => {
    return clips.filter((c) => {
      if (query && !c.title.toLowerCase().includes(query.toLowerCase())) return false;
      if (platform !== "all" && c.platform !== platform) return false;
      if (cat !== "all" && c.viral.category !== cat) return false;
      return true;
    });
  }, [clips, query, platform, cat]);

  const avg = filtered.length
    ? Math.round(filtered.reduce((s, c) => s + c.viral.score, 0) / filtered.length)
    : 0;
  const best = filtered.length ? Math.max(...filtered.map((c) => c.viral.score)) : 0;

  const recs = useMemo(
    () =>
      recommendPostingTimes(
        state.profile,
        deriveHistoricalBuckets(state.performance),
      ),
    [state.profile, state.performance],
  );

  const stamp = () =>
    new Date().toISOString().slice(0, 10).replace(/-/g, "");

  const exportJSON = () =>
    downloadJSON(`clipforge-clips-${stamp()}.json`, buildClipExport(filtered, state.profile, recs, state.performance));
  const exportCSV = () =>
    downloadText(`clipforge-clips-${stamp()}.csv`, buildClipCSV(filtered), "text/csv");
  const exportMD = () =>
    downloadText(`clipforge-clips-${stamp()}.md`, buildClipMarkdown(filtered, state.profile, recs), "text/markdown");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total Clips" value={clips.length} accent="text-brand-300" />
        <Stat label="Filtered Avg Score" value={`${avg}/100`} accent="text-emerald-300" />
        <Stat label="Top Score" value={`${best}/100`} accent="text-magenta-300" />
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              className="input pl-9"
              placeholder="Search clips…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="select w-auto"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform | "all")}
          >
            <option value="all">All platforms</option>
            {(Object.keys(PLATFORM_LABELS) as Platform[]).map((k) => (
              <option key={k} value={k}>{PLATFORM_LABELS[k]}</option>
            ))}
          </select>
          <Segmented options={CAT_OPTIONS} value={cat} onChange={setCat} />
        </div>
      </Card>

      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-white/55">
            <Download size={14} className="text-brand-300" />
            <span>
              Export {filtered.length} clip{filtered.length === 1 ? "" : "s"} as a clip plan (workflow step: export)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="text-[11px]"
              disabled={filtered.length === 0}
              onClick={exportMD}
            >
              <FileText size={13} /> Brief (.md)
            </Button>
            <Button
              className="text-[11px]"
              disabled={filtered.length === 0}
              onClick={exportCSV}
            >
              <FileSpreadsheet size={13} /> CSV
            </Button>
            <Button
              variant="primary"
              className="text-[11px]"
              disabled={filtered.length === 0}
              onClick={exportJSON}
            >
              <FileJson size={13} /> Export plan
            </Button>
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Scissors size={22} />}
          title="No clips match your filters"
          description="Adjust filters, or generate new clips from a project."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered
            .sort((a, b) => b.viral.score - a.viral.score)
            .map((c) => (
              <ClipCard key={c.id} clip={c} onOptimize={optimizeClip} onDelete={deleteClip} />
            ))}
        </div>
      )}

      <Card className="p-4">
        <div className="flex items-center gap-2 text-xs text-white/45">
          <TrendingUp size={14} className="text-brand-300" />
          Scores are heuristic Viral Potential Scores. Optimize any clip to apply
          recommended improvements and re-score.
        </div>
      </Card>
    </div>
  );
}
