import { useMemo, useState, type ReactNode } from "react";
import {
  BarChart3,
  Eye,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Plus,
  Trash2,
  Link2,
  ShieldCheck,
  TrendingUp,
  Target,
} from "lucide-react";
import { useStore } from "@/store";
import { computeAccuracy, accuracyStats, engagementIndex } from "@/engine/learning";
import { PLATFORM_LABELS } from "@/engine/topics";
import type { Platform, PerformanceRecord } from "@/types";
import { Card, Button, Modal, Field, Stat, EmptyState } from "@/components/ui";
import { AccuracyChart, CompareBars } from "@/components/charts";

export function PerformanceAnalytics() {
  const { state, addPerformance, deletePerformance, setProfile, refreshPersonalization } = useStore();
  const { performance, profile } = state;
  const [showAdd, setShowAdd] = useState(false);

  const accuracy = useMemo(() => computeAccuracy(performance), [performance]);
  const stats = useMemo(() => accuracyStats(accuracy), [accuracy]);

  const totalViews = performance.reduce((s, r) => s + r.views, 0);
  const totalEng = performance.reduce(
    (s, r) => s + r.likes + r.comments + r.shares + r.saves,
    0,
  );
  const avgRetention = performance.length
    ? Math.round(performance.reduce((s, r) => s + r.retention, 0) / performance.length)
    : 0;
  const totalGrowth = performance.reduce((s, r) => s + r.followerGrowth, 0);

  const byPlatform = useMemo(() => {
    const map = new Map<Platform, { sum: number; n: number }>();
    for (const r of performance) {
      const idx = engagementIndex(r);
      const slot = map.get(r.platform) ?? { sum: 0, n: 0 };
      slot.sum += idx;
      slot.n += 1;
      map.set(r.platform, slot);
    }
    return [...map.entries()]
      .map(([platform, v]) => ({
        label: PLATFORM_LABELS[platform].split(" ")[0],
        value: Math.round(v.sum / v.n),
        color: platformColor(platform),
      }))
      .sort((a, b) => b.value - a.value);
  }, [performance]);

  const toggleConnect = (platform: Platform) => {
    const accounts = profile.connectedAccounts.map((a) =>
      a.platform === platform ? { ...a, connected: !a.connected } : a,
    );
    setProfile({ ...profile, connectedAccounts: accounts });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Views" value={totalViews.toLocaleString()} accent="text-brand-300" />
        <Stat label="Total Engagement" value={totalEng.toLocaleString()} accent="text-cyan-300" />
        <Stat label="Avg Retention" value={`${avgRetention}%`} accent="text-emerald-300" />
        <Stat label="Follower Growth" value={`+${totalGrowth}`} accent="text-magenta-300" />
      </div>

      {/* Account connections */}
      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Link2 size={16} className="text-brand-300" />
          <h3 className="font-display text-lg font-semibold text-white">
            Connected Accounts
          </h3>
        </div>
        <p className="mt-1 text-xs text-white/50">
          Connect authorized accounts to import performance data, or enter data
          manually. No private analytics are accessed without authorized API
          access.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profile.connectedAccounts.map((a) => (
            <div
              key={a.platform}
              className={`flex items-center justify-between rounded-xl border p-3 transition ${
                a.connected
                  ? "border-emerald-400/25 bg-emerald-500/5"
                  : "border-white/8 bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${a.connected ? "bg-emerald-400" : "bg-white/20"}`} />
                <span className="text-sm font-medium text-white">{PLATFORM_LABELS[a.platform]}</span>
              </div>
              <Button
                variant={a.connected ? "ghost" : "primary"}
                className="text-[11px]"
                onClick={() => toggleConnect(a.platform)}
              >
                {a.connected ? "Connected" : "Connect"}
              </Button>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-xl border border-amber-400/15 bg-amber-500/5 p-3 text-xs text-amber-200/70">
          <ShieldCheck size={13} className="mr-1 inline" />
          Connecting an account is a placeholder for authorized API access.
          Import real metrics via that integration, or enter performance data
          manually below.
        </p>
      </Card>

      {/* Accuracy */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="label">Prediction Accuracy</div>
            <h3 className="mt-1 font-display text-lg font-semibold text-white">
              Predicted vs Actual Performance
            </h3>
          </div>
          <Button variant="primary" className="text-xs" onClick={() => setShowAdd(true)}>
            <Plus size={14} /> Add performance data
          </Button>
        </div>

        {accuracy.length > 0 ? (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <AccuracyStat label="Records" value={stats.count} />
              <AccuracyStat label="Mean abs. error" value={stats.meanAbsoluteError} sub="Lower is better" />
              <AccuracyStat label="Correlation" value={stats.correlation.toFixed(2)} sub="Predicted↔actual" />
              <AccuracyStat label="Bias" value={`${stats.calibrationBias > 0 ? "+" : ""}${stats.calibrationBias}`} sub="Avg offset" />
            </div>
            <div className="mt-4">
              <AccuracyChart data={accuracy} />
            </div>
            <p className="mt-2 text-xs text-white/45">
              Calibration is {profile.dataVolume >= 15 ? "enabled" : `pending (${profile.dataVolume}/15 records)`}.
              Add more records to validate the model and enable calibrated probability estimates.
            </p>
          </>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={<BarChart3 size={22} />}
              title="No performance data yet"
              description="Enter real performance data to compare predictions with actual results and personalize the engine."
              action={
                <Button variant="primary" onClick={() => setShowAdd(true)}>
                  <Plus size={15} /> Add performance data
                </Button>
              }
            />
          </div>
        )}
      </Card>

      {/* Engagement by platform + retention */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="label">Engagement Index by Platform</div>
          <h3 className="mt-1 font-display text-lg font-semibold text-white">
            Where your content performs best
          </h3>
          {byPlatform.length > 0 ? (
            <div className="mt-3">
              <CompareBars data={byPlatform} />
            </div>
          ) : (
            <p className="mt-4 text-sm text-white/40">Add performance data to see platform comparison.</p>
          )}
        </Card>

        <Card className="p-5">
          <div className="label">Learning & Personalization</div>
          <h3 className="mt-1 font-display text-lg font-semibold text-white">
            What the engine has learned
          </h3>
          <div className="mt-4 space-y-3">
            <LearnItem icon={<Target size={15} />} label="Best topics" value={profile.bestTopics.slice(0, 3).join(" · ") || "Not enough data"} />
            <LearnItem icon={<TrendingUp size={15} />} label="Preferred duration" value={`${profile.preferredDurationSec}s`} />
            <LearnItem icon={<BarChart3 size={15} />} label="Top platform" value={profile.platforms[0] ? PLATFORM_LABELS[profile.platforms[0]] : "Not enough data"} />
            <LearnItem icon={<ShieldCheck size={15} />} label="Niche" value={profile.nicheLabel} />
          </div>
          <Button variant="subtle" className="mt-4 text-xs" onClick={refreshPersonalization}>
            <TrendingUp size={13} /> Re-personalize from data
          </Button>
        </Card>
      </div>

      {/* Performance records table */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">
            Performance Records
          </h3>
          <Button variant="primary" className="text-xs" onClick={() => setShowAdd(true)}>
            <Plus size={14} /> Add record
          </Button>
        </div>
        {performance.length === 0 ? (
          <p className="mt-4 text-sm text-white/40">No records yet.</p>
        ) : (
          <div className="scroll-area mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-white/8 text-left text-xs text-white/40">
                  <th className="py-2 pr-3 font-medium">Title</th>
                  <th className="py-2 pr-3 font-medium">Platform</th>
                  <th className="py-2 pr-3 font-medium">Views</th>
                  <th className="py-2 pr-3 font-medium">Engage</th>
                  <th className="py-2 pr-3 font-medium">Watch</th>
                  <th className="py-2 pr-3 font-medium">Retention</th>
                  <th className="py-2 pr-3 font-medium">Pred → Actual</th>
                  <th className="py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {[...performance]
                  .sort((a, b) => (a.date < b.date ? 1 : -1))
                  .map((r) => (
                    <tr key={r.id} className="border-b border-white/5">
                      <td className="py-2.5 pr-3 font-medium text-white/80">{r.title}</td>
                      <td className="py-2.5 pr-3 text-white/50">{PLATFORM_LABELS[r.platform]}</td>
                      <td className="py-2.5 pr-3 text-white/60">{r.views.toLocaleString()}</td>
                      <td className="py-2.5 pr-3 text-white/60">
                        {(r.likes + r.comments + r.shares + r.saves).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-3 text-white/60">{r.avgWatchSec}s</td>
                      <td className="py-2.5 pr-3 text-white/60">{r.retention}%</td>
                      <td className="py-2.5 pr-3 text-white/60">
                        {r.predictedScore !== undefined ? `${r.predictedScore} → ${Math.round(engagementIndex(r))}` : "—"}
                      </td>
                      <td className="py-2.5">
                        <button
                          onClick={() => deletePerformance(r.id)}
                          className="text-white/30 hover:text-rose-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AddPerformanceModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={addPerformance} />
    </div>
  );
}

function platformColor(p: Platform): string {
  const map: Record<Platform, string> = {
    "instagram-reels": "#E879F9",
    "youtube-shorts": "#7C82F5",
    tiktok: "#22D3EE",
    "facebook-reels": "#34D399",
    linkedin: "#FBBF24",
  };
  return map[p];
}

function AccuracyStat({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="label">{label}</div>
      <div className="mt-1 font-display text-xl font-bold text-white">{value}</div>
      {sub && <div className="text-[10px] text-white/40">{sub}</div>}
    </div>
  );
}

function LearnItem({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-200">
        {icon}
      </span>
      <div className="min-w-0">
        <div className="label">{label}</div>
        <div className="mt-0.5 text-sm text-white/80">{value}</div>
      </div>
    </div>
  );
}

function AddPerformanceModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (r: Omit<PerformanceRecord, "id">) => void;
}) {
  const empty = {
    title: "",
    platform: "youtube-shorts" as Platform,
    date: toISO(new Date()),
    time: "19:30",
    views: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    saves: 0,
    avgWatchSec: 0,
    retention: 0,
    followerGrowth: 0,
    predictedScore: undefined as number | undefined,
  };
  const [form, setForm] = useState(empty);

  const set = (k: keyof typeof form, v: number | string | undefined) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title.trim()) return;
    onAdd({ ...form, title: form.title.trim() });
    setForm(empty);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Performance Data" maxWidth="max-w-xl">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Title">
            <input className="input" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Clip / post title" />
          </Field>
          <Field label="Platform">
            <select className="select" value={form.platform} onChange={(e) => set("platform", e.target.value)}>
              {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date">
            <input className="input" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Posting time (optional)" hint="Used to personalize posting times">
            <input className="input" type="time" value={form.time} onChange={(e) => set("time", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <NumField icon={<Eye size={13} />} label="Views" v={form.views} on={(v) => set("views", v)} />
          <NumField icon={<Heart size={13} />} label="Likes" v={form.likes} on={(v) => set("likes", v)} />
          <NumField icon={<MessageSquare size={13} />} label="Comments" v={form.comments} on={(v) => set("comments", v)} />
          <NumField icon={<Share2 size={13} />} label="Shares" v={form.shares} on={(v) => set("shares", v)} />
          <NumField icon={<Bookmark size={13} />} label="Saves" v={form.saves} on={(v) => set("saves", v)} />
          <NumField icon={<TrendingUp size={13} />} label="Follower growth" v={form.followerGrowth} on={(v) => set("followerGrowth", v)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Avg watch duration (sec)">
            <input className="input" type="number" value={form.avgWatchSec} onChange={(e) => set("avgWatchSec", Number(e.target.value))} />
          </Field>
          <Field label="Retention rate (%)">
            <input className="input" type="number" value={form.retention} onChange={(e) => set("retention", Number(e.target.value))} />
          </Field>
        </div>
        <Field label="Predicted viral score (optional)" hint="Links to a clip's prediction for accuracy tracking">
          <input className="input" type="number" value={form.predictedScore ?? ""} onChange={(e) => set("predictedScore", e.target.value ? Number(e.target.value) : undefined)} placeholder="0–100" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={!form.title.trim()}>
            <Plus size={15} /> Add record
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function NumField({
  icon,
  label,
  v,
  on,
}: {
  icon: ReactNode;
  label: string;
  v: number;
  on: (n: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center gap-1 text-[11px] font-medium text-white/55">
        {icon} {label}
      </span>
      <input
        className="input mt-1"
        type="number"
        value={v}
        onChange={(e) => on(Number(e.target.value))}
      />
    </label>
  );
}

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
