// ---------------------------------------------------------------------------
// Initial seed data — a realistic starting state so every dashboard is alive
// on first load. All figures are illustrative seed data the user can edit or
// replace with their own connected/entered performance data.
// ---------------------------------------------------------------------------

import type {
  CalendarPost,
  Clip,
  Competitor,
  CreatorProfile,
  PerformanceRecord,
  Project,
} from "@/types";
import { TREND_TOPICS } from "./topics";
import { generateClips } from "./clipForge";

const now = Date.now();
const day = 86400000;

export const SEED_PROFILE: CreatorProfile = {
  niche: "artificial-intelligence",
  nicheLabel: "Artificial Intelligence",
  platforms: ["youtube-shorts", "instagram-reels", "tiktok", "linkedin"],
  preferredDurationSec: 48,
  timezone: "Asia/Kolkata",
  audienceLocation: "India",
  audienceLanguage: "hinglish",
  bestTopics: ["AI agents in software", "Local AI", "AI study tools"],
  successfulHooks: [
    "AI might change your workflow forever — here's what's real.",
    "Stop using technology the slow way — here's the fast version.",
  ],
  connectedAccounts: [
    { platform: "youtube-shorts", connected: true },
    { platform: "instagram-reels", connected: false },
    { platform: "tiktok", connected: false },
    { platform: "facebook-reels", connected: false },
    { platform: "linkedin", connected: false },
  ],
  dataVolume: 0, // recomputed from records at store init
};

function buildSeed(): {
  profile: CreatorProfile;
  projects: Project[];
  clips: Clip[];
  performance: PerformanceRecord[];
  calendar: CalendarPost[];
  competitors: Competitor[];
} {
  const aiTopic = TREND_TOPICS.find((t) => t.id === "t-ai-agents")!;
  const techTopic = TREND_TOPICS.find((t) => t.id === "t-tech-local-ai")!;

  const project: Project = {
    id: "proj-seed",
    name: "AI Agents Deep Dive",
    niche: "artificial-intelligence",
    source: "url",
    sourceLabel: "https://example-source.com/ai-agents-talk",
    durationSec: 420,
    clips: [],
    createdAt: now - day * 9,
  };

  const profile = { ...SEED_PROFILE, dataVolume: 0 };

  const clips: Clip[] = [
    ...generateClips({
      projectId: project.id,
      niche: project.niche,
      topic: aiTopic,
      profile,
      count: 3,
      platform: "youtube-shorts",
    }),
    ...generateClips({
      projectId: project.id,
      niche: project.niche,
      topic: techTopic,
      profile,
      count: 2,
      platform: "instagram-reels",
    }),
  ];
  project.clips = clips.map((c) => c.id);

  // Optimize one seed clip so the "Optimize" workflow is visible.
  clips[0] = { ...clips[0], status: "optimized" };

  // Seed performance records (illustrative) — feeds the feedback loop.
  const performance: PerformanceRecord[] = [
    {
      id: "perf-1",
      clipId: clips[0].id,
      title: clips[0].title,
      platform: "youtube-shorts",
      date: iso(now - day * 8),
      time: "18:30",
      views: 48200,
      likes: 3210,
      comments: 214,
      shares: 980,
      saves: 760,
      avgWatchSec: 41,
      retention: 62,
      followerGrowth: 180,
      predictedScore: clips[0].viral.score,
    },
    {
      id: "perf-2",
      title: "Local AI — 45s explainer",
      platform: "instagram-reels",
      date: iso(now - day * 6),
      time: "19:30",
      views: 31800,
      likes: 2440,
      comments: 132,
      shares: 640,
      saves: 910,
      avgWatchSec: 33,
      retention: 55,
      followerGrowth: 120,
      predictedScore: 78,
    },
    {
      id: "perf-3",
      title: "AI agents — opinion clip",
      platform: "tiktok",
      date: iso(now - day * 5),
      time: "20:00",
      views: 96400,
      likes: 8120,
      comments: 540,
      shares: 2200,
      saves: 1300,
      avgWatchSec: 38,
      retention: 68,
      followerGrowth: 410,
      predictedScore: 86,
    },
    {
      id: "perf-4",
      title: "AI agents — tutorial cut",
      platform: "youtube-shorts",
      date: iso(now - day * 4),
      time: "17:30",
      views: 27600,
      likes: 1980,
      comments: 156,
      shares: 420,
      saves: 680,
      avgWatchSec: 35,
      retention: 58,
      followerGrowth: 90,
      predictedScore: 81,
    },
    {
      id: "perf-5",
      title: "Local AI — demo clip",
      platform: "linkedin",
      date: iso(now - day * 3),
      time: "08:30",
      views: 14200,
      likes: 1120,
      comments: 88,
      shares: 300,
      saves: 540,
      avgWatchSec: 30,
      retention: 52,
      followerGrowth: 60,
      predictedScore: 74,
    },
    {
      id: "perf-6",
      title: "AI deepfakes — explainer",
      platform: "instagram-reels",
      date: iso(now - day * 2),
      time: "19:30",
      views: 41200,
      likes: 3010,
      comments: 198,
      shares: 860,
      saves: 1020,
      avgWatchSec: 42,
      retention: 64,
      followerGrowth: 160,
      predictedScore: 83,
    },
    {
      id: "perf-7",
      title: "AI study tools — educational",
      platform: "youtube-shorts",
      date: iso(now - day * 1),
      time: "18:30",
      views: 35900,
      likes: 2680,
      comments: 174,
      shares: 590,
      saves: 880,
      avgWatchSec: 39,
      retention: 61,
      followerGrowth: 140,
      predictedScore: 80,
    },
    {
      id: "perf-8",
      title: "AI agents — reaction clip",
      platform: "tiktok",
      date: iso(now),
      time: "20:00",
      views: 71200,
      likes: 5640,
      comments: 388,
      shares: 1480,
      saves: 990,
      avgWatchSec: 36,
      retention: 63,
      followerGrowth: 320,
      predictedScore: 84,
    },
  ];

  const calendar: CalendarPost[] = [
    {
      id: "post-1",
      date: iso(now + day * 1),
      time: "19:30",
      platform: "instagram-reels",
      topic: "Deepfakes and the new trust problem",
      clipId: clips[3]?.id,
      caption:
        "You can no longer trust your eyes — here's the one method that works to spot a deepfake.",
      hashtags: ["#deepfakes", "#ai", "#medialiteracy", "#techexplained"],
      status: "planned",
    },
    {
      id: "post-2",
      date: iso(now + day * 2),
      time: "18:30",
      platform: "youtube-shorts",
      topic: "Running AI on your own phone",
      clipId: clips[4]?.id,
      caption: "AI that runs entirely on your phone is finally here. Watch till the end.",
      hashtags: ["#localAI", "#AI", "#privacy", "#tech"],
      status: "planned",
    },
    {
      id: "post-3",
      date: iso(now + day * 4),
      time: "20:00",
      platform: "tiktok",
      topic: "How AI agents are changing software development",
      caption: "This is what happens when AI starts doing your entire workflow.",
      hashtags: ["#aiagents", "#devlife", "#AI", "#coding"],
      status: "planned",
    },
  ];

  const competitors: Competitor[] = [
    {
      id: "comp-seed-1",
      url: "https://youtube.com/@AIExplained",
      name: "AI Explained",
      niche: "artificial-intelligence",
      themes: ["AI tools", "AI news", "Prompt techniques"],
      frequency: "4–5 posts/week",
      publicEngagement: "82K–150K public interactions (visible publicly)",
      recurringFormats: ["Explainer", "Opinion video", "Tutorial"],
      commonHooks: [
        "Here's what nobody tells you about AI tools",
        "This changed everything about AI news",
      ],
      attentionTopics: [
        "AI tools — the approach that's getting the most attention",
        "What's working for AI news right now",
      ],
      opportunities: [
        "Explore \"AI use cases\" — a recurring theme in your niche that this competitor leans less on, offering a clear content gap.",
        "Explore \"AI opinions\" — a recurring theme in your niche that this competitor leans less on, offering a clear content gap.",
      ],
      analyzedAt: now - day * 3,
      note:
        "Analysis is based on publicly accessible content and signals for youtube.com/@AIExplained. No private analytics or behind-the-login metrics were accessed. Verify figures directly on the source.",
    },
    {
      id: "comp-seed-2",
      url: "https://instagram.com/tech.daily",
      name: "Tech Daily",
      niche: "technology",
      themes: ["New gadgets", "Software tips", "Setup guides"],
      frequency: "2–3 posts/week",
      publicEngagement: "45K–90K public interactions (visible publicly)",
      recurringFormats: ["Listicle", "Demo", "Vlog"],
      commonHooks: [
        "Stop doing new gadgets the wrong way",
        "The truth about software tips, explained simply",
      ],
      attentionTopics: [
        "New gadgets — the approach that's getting the most attention",
        "What's working for software tips right now",
      ],
      opportunities: [
        "Explore \"Tech news\" — a recurring theme in your niche that this competitor leans less on, offering a clear content gap.",
        "Explore \"Product comparisons\" — a recurring theme in your niche that this competitor leans less on, offering a clear content gap.",
      ],
      analyzedAt: now - day * 5,
      note:
        "Analysis is based on publicly accessible content and signals for instagram.com/tech.daily. No private analytics or behind-the-login metrics were accessed. Verify figures directly on the source.",
    },
  ];

  return { profile, projects: [project], clips, performance, calendar, competitors };
}

function iso(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export function createSeedState() {
  const s = buildSeed();
  s.profile.dataVolume = s.performance.length;
  return s;
}
