import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Clock,
  CalendarPlus,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Info,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/store";
import {
  recommendPostingTimes,
  defaultPostForPlatform,
  DAY_NAMES,
} from "@/engine/posting";
import { deriveHistoricalBuckets } from "@/engine/learning";
import { PLATFORM_LABELS } from "@/engine/topics";
import type { CalendarPost, HistoricalBucket, Platform } from "@/types";
import { Card, Chip, Button, Modal, Field, Segmented, EmptyState, Stat } from "@/components/ui";
import { Heatmap } from "@/components/charts";

export function SmartPostingCalendar() {
  const { state, addCalendar, updateCalendar, deleteCalendar } = useStore();
  const { calendar, profile, performance } = state;

  const buckets = useMemo(() => deriveHistoricalBuckets(performance), [performance]);
  const recs = useMemo(() => recommendPostingTimes(profile, buckets), [profile, buckets]);

  const [view, setView] = useState<"week" | "month" | "list">("week");
  const [showAdd, setShowAdd] = useState(false);

  const today = new Date();
  const weekStart = startOfWeek(today);

  const heatValues = useMemo(() => {
    const days = 7;
    const hours = 16; // 8:00–23:00
    const matrix: number[][] = Array.from({ length: days }, () =>
      Array.from({ length: hours }, () => 0),
    );
    for (const b of buckets as HistoricalBucket[]) {
      for (const [key, score] of Object.entries(b.windows)) {
        const [d, h] = key.split(":").map(Number);
        const hi = h - 8;
        if (d >= 0 && d < 7 && hi >= 0 && hi < hours) matrix[d][hi] = score;
      }
    }
    return matrix;
  }, [buckets]);

  const hasPersonalData = buckets.length > 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Scheduled" value={calendar.filter((p) => p.status === "planned").length} accent="text-brand-300" />
        <Stat label="Published" value={calendar.filter((p) => p.status === "published").length} accent="text-emerald-300" />
        <Stat label="Personalized windows" value={buckets.length} sub={hasPersonalData ? "From your data" : "General hypothesis"} accent="text-cyan-300" />
      </div>

      {/* Posting time recommendations */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">
            Smart Posting Time Predictor
          </h3>
          <Chip tone={hasPersonalData ? "emerald" : "amber"}>
            <ShieldCheck size={12} /> {hasPersonalData ? "Personalized" : "General hypothesis"}
          </Chip>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recs.map((r) => (
            <Card key={r.platform} hover className="p-5">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold text-white">
                  {PLATFORM_LABELS[r.platform]}
                </h4>
                <Chip tone={r.basis === "personalized" ? "emerald" : "amber"}>
                  {Math.round(r.confidence)}% confidence
                </Chip>
              </div>

              <div className="mt-4 rounded-xl border border-brand-400/20 bg-brand-500/5 p-3">
                <div className="label">Primary recommendation</div>
                <div className="mt-1 font-display text-lg font-bold text-white">
                  {r.primaryDay}, {r.primaryTime}
                </div>
              </div>

              <div className="mt-3">
                <div className="label mb-1">Alternatives</div>
                <div className="space-y-1">
                  {r.alternatives.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-white/65">
                      <Clock size={12} className="text-white/40" /> {a.day}, {a.time}
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-white/50">{r.explanation}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Heatmap */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="label">Posting-Time Heatmap</div>
            <h3 className="mt-1 font-display text-lg font-semibold text-white">
              Audience activity by day & hour
            </h3>
          </div>
          <Chip tone={hasPersonalData ? "emerald" : "amber"}>
            {hasPersonalData ? "Your historical data" : "General activity (hypothesis)"}
          </Chip>
        </div>
        <div className="mt-3">
          {hasPersonalData ? (
            <Heatmap
              days={DAY_NAMES}
              hours={Array.from({ length: 16 }, (_, i) => i + 8)}
              values={heatValues}
              hourLabels={Array.from({ length: 16 }, (_, i) => `${i + 8}:00`)}
            />
          ) : (
            <EmptyState
              icon={<Info size={20} />}
              title="No personal posting data yet"
              description="Connect accounts or enter performance data with posting times to see a personalized activity heatmap. The general hypothesis above is a starting point to test."
            />
          )}
        </div>
        <p className="mt-3 text-xs text-white/40">
          Brighter cells indicate higher historical engagement. Without personal
          data, recommendations are general starting hypotheses — not personalized.
        </p>
      </Card>

      {/* Calendar */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Content Calendar
            </h3>
            <p className="text-xs text-white/45">
              {formatDate(weekStart)} — {formatDate(new Date(weekStart.getTime() + 6 * 86400000))}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Segmented
              options={[
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
                { value: "list", label: "List" },
              ]}
              value={view}
              onChange={setView}
            />
            <Button variant="primary" className="text-xs" onClick={() => setShowAdd(true)}>
              <CalendarPlus size={14} /> Add post
            </Button>
          </div>
        </div>

        {view === "week" ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-7">
            {Array.from({ length: 7 }, (_, i) => {
              const day = new Date(weekStart.getTime() + i * 86400000);
              const iso = toISO(day);
              const dayPosts = calendar
                .filter((p) => p.date === iso)
                .sort((a, b) => (a.time < b.time ? -1 : 1));
              const isToday = toISO(day) === toISO(today);
              return (
                <div
                  key={i}
                  className={`rounded-xl border p-3 ${
                    isToday ? "border-brand-400/40 bg-brand-500/5" : "border-white/8 bg-white/[0.02]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/70">
                      {DAY_NAMES[day.getDay()]}
                    </span>
                    <span className="text-[10px] text-white/40">{day.getDate()}</span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {dayPosts.length === 0 && (
                      <div className="py-3 text-center text-[10px] text-white/30">No posts</div>
                    )}
                    {dayPosts.map((p) => (
                      <PostChip
                        key={p.id}
                        post={p}
                        onToggle={(status) => updateCalendar(toStatus(p, status))}
                        onDelete={() => deleteCalendar(p.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : view === "month" ? (
          <MonthGrid
            posts={calendar}
            onToggle={(p, status) => updateCalendar(toStatus(p, status))}
          />
        ) : (
          <div className="mt-4 space-y-2">
            {calendar.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={22} />}
                title="No posts scheduled"
                description="Add a post manually or use a posting recommendation."
                action={
                  <Button variant="primary" onClick={() => setShowAdd(true)}>
                    <CalendarPlus size={15} /> Add post
                  </Button>
                }
              />
            ) : (
              [...calendar]
                .sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1))
                .map((p) => (
                  <PostRow
                    key={p.id}
                    post={p}
                    onToggle={(status) => updateCalendar(toStatus(p, status))}
                    onDelete={() => deleteCalendar(p.id)}
                  />
                ))
            )}
          </div>
        )}
      </Card>

      <AddPostModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        defaults={(() => {
          const { day, time } = defaultPostForPlatform(recs, profile.platforms[0] ?? "instagram-reels");
          return { platform: profile.platforms[0] ?? "instagram-reels", day, time };
        })()}
        onAdd={addCalendar}
      />
    </div>
  );
}

function PostChip({
  post,
  onToggle,
  onDelete,
}: {
  post: CalendarPost;
  onToggle: (s: "planned" | "published") => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-lg border p-2 ${
        post.status === "published"
          ? "border-emerald-400/20 bg-emerald-500/5"
          : "border-white/8 bg-white/[0.03]"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold text-brand-300">{post.time}</span>
        <Chip tone="default" className="px-1.5 py-0 text-[9px]">
          {PLATFORM_LABELS[post.platform]}
        </Chip>
      </div>
      <div className="mt-1 line-clamp-2 text-[11px] text-white/70">{post.topic || "Untitled"}</div>
      <div className="mt-1.5 flex gap-1">
        <button
          onClick={() => onToggle(post.status === "published" ? "planned" : "published")}
          className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-semibold transition ${
            post.status === "published"
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-white/5 text-white/50 hover:text-white"
          }`}
        >
          <CheckCircle2 size={10} /> {post.status === "published" ? "Done" : "Publish"}
        </button>
        <button onClick={onDelete} className="rounded-md px-1.5 py-0.5 text-[9px] text-white/30 hover:text-rose-300">
          <Trash2 size={10} />
        </button>
      </div>
    </motion.div>
  );
}

function PostRow({
  post,
  onToggle,
  onDelete,
}: {
  post: CalendarPost;
  onToggle: (s: "planned" | "published") => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="flex w-28 shrink-0 flex-col">
        <span className="font-mono text-sm font-bold text-brand-300">{post.time}</span>
        <span className="text-[11px] text-white/40">{post.date}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Chip tone="default" className="px-2 py-0 text-[10px]">{PLATFORM_LABELS[post.platform]}</Chip>
          {post.status === "published" && <Chip tone="emerald" className="px-2 py-0 text-[10px]">Published</Chip>}
        </div>
        <div className="mt-1 truncate text-sm text-white/80">{post.topic || "Untitled post"}</div>
        {post.caption && <div className="truncate text-xs text-white/45">{post.caption}</div>}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onToggle(post.status === "published" ? "planned" : "published")}
          className="btn-subtle px-2 py-1 text-[11px]"
        >
          <TrendingUp size={12} /> {post.status === "published" ? "Reopen" : "Mark published"}
        </button>
        <button onClick={onDelete} className="flex h-8 w-8 items-center justify-center rounded-lg text-white/30 hover:text-rose-300">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function AddPostModal({
  open,
  onClose,
  defaults,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  defaults: { platform: Platform; day: string; time: string };
  onAdd: (p: CalendarPost) => void;
}) {
  const [platform, setPlatform] = useState<Platform>(defaults.platform);
  const [date, setDate] = useState(toISO(new Date()));
  const [time, setTime] = useState(defaults.time);
  const [topic, setTopic] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");

  const submit = () => {
    onAdd({
      id: `post-${Math.random().toString(36).slice(2, 9)}`,
      date,
      time,
      platform,
      topic: topic.trim(),
      caption: caption.trim(),
      hashtags: hashtags.split(/\s+/).filter(Boolean),
      status: "planned",
    });
    setTopic("");
    setCaption("");
    setHashtags("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Post">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Platform">
            <select className="select" value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
              {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
              ))}
            </select>
          </Field>
          <Field label="Date">
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>
        <Field label="Time">
          <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
        <Field label="Topic">
          <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. How AI agents change dev workflows" />
        </Field>
        <Field label="Suggested caption">
          <textarea className="input min-h-[70px]" value={caption} onChange={(e) => setCaption(e.target.value)} />
        </Field>
        <Field label="Hashtags" hint="Space separated, no #">
          <input className="input" value={hashtags} onChange={(e) => setHashtags(e.target.value)} placeholder="ai aiagents devlife" />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit} disabled={!date || !time}>
            <CalendarPlus size={15} /> Add to calendar
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function MonthGrid({
  posts,
  onToggle,
}: {
  posts: CalendarPost[];
  onToggle: (p: CalendarPost, status: "planned" | "published") => void;
}) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const start = startOfWeek(first);
  const days = 42; // 6 weeks
  const cells: Date[] = Array.from({ length: days }, (_, i) => {
    const d = new Date(start.getTime() + i * 86400000);
    return d;
  });

  return (
    <div className="mt-4 overflow-x-auto scroll-area">
      <div className="min-w-[560px]">
        <div className="mb-2 grid grid-cols-7 gap-2 text-center">
          {DAY_NAMES.map((d) => (
            <div key={d} className="text-[11px] font-semibold text-white/45">
              {d.slice(0, 3)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((d, i) => {
            const iso = toISO(d);
            const inMonth = d.getMonth() === month;
            const isToday = iso === toISO(today);
            const dayPosts = posts
              .filter((p) => p.date === iso)
              .sort((a, b) => (a.time < b.time ? -1 : 1));
            return (
              <div
                key={i}
                className={`min-h-[104px] rounded-xl border p-2 ${
                  isToday
                    ? "border-brand-400/40 bg-brand-500/5"
                    : inMonth
                      ? "border-white/8 bg-white/[0.02]"
                      : "border-white/5 bg-transparent opacity-40"
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/60">{d.getDate()}</span>
                </div>
                <div className="space-y-1">
                  {dayPosts.slice(0, 2).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => onToggle(p, p.status === "published" ? "planned" : "published")}
                      className={`block w-full rounded-md border px-1.5 py-1 text-left text-[10px] transition ${
                        p.status === "published"
                          ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-200"
                          : "border-brand-400/30 bg-brand-500/10 text-brand-100"
                      }`}
                    >
                      <span className="font-mono">{p.time}</span> · {p.topic || "Untitled"}
                    </button>
                  ))}
                  {dayPosts.length > 2 && (
                    <span className="text-[10px] text-white/40">+{dayPosts.length - 2} more</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-3 text-[11px] text-white/40">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-brand-500/60" /> Planned
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500/60" /> Published
          </span>
          <span className="ml-auto">Click a post chip to toggle its status</span>
        </div>
      </div>
    </div>
  );
}

function toStatus(p: CalendarPost, status: "planned" | "published"): CalendarPost {
  return { ...p, status };
}

function startOfWeek(d: Date): Date {
  const x = new Date(d);
  const day = x.getDay();
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
