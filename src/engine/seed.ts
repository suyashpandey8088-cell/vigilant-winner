// ---------------------------------------------------------------------------
// Initial state — a clean, empty workspace.
//
// There is intentionally NO demo project, clip, calendar post, competitor or
// performance record on first load. The creator starts from a blank canvas and
// builds everything themselves. We only provide a sensible default profile
// (a broad, non-AI niche + platform connections) that the user can edit in
// Settings. Trend topics (in engine/topics.ts) are reference discovery data,
// not projects.
// ---------------------------------------------------------------------------

import type {
  CalendarPost,
  Clip,
  Competitor,
  CreatorProfile,
  PerformanceRecord,
  Project,
} from "@/types";

export const SEED_PROFILE: CreatorProfile = {
  // A broad, neutral default niche — not tied to any single topic area.
  niche: "technology",
  nicheLabel: "Technology",
  platforms: ["youtube-shorts", "instagram-reels", "tiktok", "linkedin"],
  preferredDurationSec: 45,
  timezone: "Asia/Kolkata",
  audienceLocation: "India",
  audienceLanguage: "hinglish",
  bestTopics: [],
  successfulHooks: [],
  connectedAccounts: [
    { platform: "youtube-shorts", connected: false },
    { platform: "instagram-reels", connected: false },
    { platform: "tiktok", connected: false },
    { platform: "facebook-reels", connected: false },
    { platform: "linkedin", connected: false },
  ],
  dataVolume: 0, // recomputed from records at store init
};

export function createSeedState(): {
  profile: CreatorProfile;
  projects: Project[];
  clips: Clip[];
  performance: PerformanceRecord[];
  calendar: CalendarPost[];
  competitors: Competitor[];
} {
  return {
    profile: { ...SEED_PROFILE, dataVolume: 0 },
    projects: [],
    clips: [],
    performance: [],
    calendar: [],
    competitors: [],
  };
}
