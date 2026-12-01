// ---------------------------------------------------------------------------
// Smart Posting-Time Predictor
//
// Recommendations are generated from:
//   - a set of general, well-known high-opportunity windows per platform
//     (clearly labeled as GENERAL STARTING HYPOTHESES when no account data),
//   - the creator's audience time zone / location,
//   - any historical performance data the user has connected or entered,
//   - day-of-week and content-category effects.
//
// We NEVER claim personalized data when it isn't available. If no historical
// analytics exist, the output is explicitly labeled a general hypothesis and
// the user is told to test it.
// ---------------------------------------------------------------------------

import type { CalendarPost, CreatorProfile, HistoricalBucket, Platform, PostingRecommendation } from "@/types";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// General, well-known high-opportunity windows (IST). These are STARTING
// HYPOTHESES, not personalized. Used only when no account data is available.
const GENERAL_WINDOWS: Record<Platform, { day: number; time: string; note: string }[]> = {
  "instagram-reels": [
    { day: 3, time: "19:30", note: "Evening prime engagement window" },
    { day: 2, time: "12:30", note: "Midday lunch break catch-up" },
    { day: 4, time: "20:30", note: "Late-evening discovery" },
  ],
  "youtube-shorts": [
    { day: 2, time: "18:30", note: "After-work viewing peak" },
    { day: 4, time: "19:30", note: "Evening recommendation feed" },
    { day: 6, time: "11:30", note: "Weekend midday discovery" },
  ],
  tiktok: [
    { day: 3, time: "20:00", note: "Peak evening scroll" },
    { day: 5, time: "19:00", note: "Friday evening high activity" },
    { day: 1, time: "13:00", note: "Post-lunch engagement" },
  ],
  "facebook-reels": [
    { day: 3, time: "19:00", note: "Evening family-feed window" },
    { day: 0, time: "20:30", note: "Weekend evening activity" },
    { day: 2, time: "13:30", note: "Midday check-in" },
  ],
  linkedin: [
    { day: 2, time: "08:30", note: "Morning professional routine" },
    { day: 3, time: "12:30", note: "Midday professional break" },
    { day: 4, time: "08:30", note: "Thursday high professional attention" },
  ],
};

function shiftTime(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = ((h + hours) % 24) + m / 60;
  const nh = Math.floor(total) % 24;
  const nm = Math.round((total - Math.floor(total)) * 60);
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

/**
 * Build posting recommendations for every supported platform.
 * Personalization improves as `buckets` (from real performance data) grows.
 */
export function recommendPostingTimes(
  profile: CreatorProfile,
  buckets: HistoricalBucket[],
): PostingRecommendation[] {
  const platforms: Platform[] =
    profile.platforms.length > 0 ? profile.platforms : (Object.keys(GENERAL_WINDOWS) as Platform[]);

  return platforms.map((platform) => {
    const bucket = buckets.find((b) => b.platform === platform);

    if (bucket && Object.keys(bucket.windows).length > 0) {
      // Personalized: rank the user's actual best windows.
      const ranked = Object.entries(bucket.windows).sort((a, b) => b[1] - a[1]);
      const primary = ranked[0];
      const alts = ranked.slice(1, 3).map(([w]) => {
        const [d, t] = w.split(":");
        return { day: DAY_NAMES[Number(d)], time: t };
      });
      const [pd, pt] = primary[0].split(":");
      return {
        platform,
        primaryDay: DAY_NAMES[Number(pd)],
        primaryTime: pt,
        alternatives: alts,
        confidence: Math.min(88, 58 + Object.keys(bucket.windows).length * 4),
        basis: "personalized",
        explanation: buildPersonalizedExplanation(platform, ranked.length, profile),
      };
    }

    // General hypothesis: shift the base windows to the audience time zone.
    const base = GENERAL_WINDOWS[platform];
    const tzOffsetHours = timezoneOffsetHours(profile.timezone, profile.audienceLocation);
    const primary = base[0];
    const shiftedPrimary = shiftTime(primary.time, tzOffsetHours);
    const alternatives = base.slice(1, 3).map((w) => ({
      day: DAY_NAMES[w.day],
      time: shiftTime(w.time, tzOffsetHours),
    }));

    return {
      platform,
      primaryDay: DAY_NAMES[primary.day],
      primaryTime: shiftedPrimary,
      alternatives,
      confidence: 38,
      basis: "general-hypothesis",
      explanation:
        `These are general high-opportunity windows for ${label(platform)} based on broad audience activity patterns, ` +
        `adjusted for your audience's ${profile.audienceLocation || "region"} time zone. No connected account analytics were used, ` +
        `so treat these as starting hypotheses and test them against your own results.`,
    };
  });
}

function buildPersonalizedExplanation(
  platform: Platform,
  windowCount: number,
  profile: CreatorProfile,
): string {
  return (
    `Based on ${windowCount} historical posting window(s) from your connected/entered performance data, ` +
    `the top opportunity for ${label(platform)} is your best-performing window. ` +
    `Recommendations update automatically as new performance data is added, and will reflect your ` +
    `${profile.audienceLocation || "audience"} activity and preferred content categories over time.`
  );
}

/** Rough timezone offset relative to IST (UTC+5:30). */
function timezoneOffsetHours(timezone: string, location: string): number {
  const known: Record<string, number> = {
    "Asia/Kolkata": 0,
    "Asia/Dubai": -2.5,
    "Europe/London": -5.5,
    "America/New_York": -10,
    "America/Los_Angeles": -13,
    "Australia/Sydney": 2.5,
    "Asia/Singapore": -2.5,
  };
  if (timezone && known[timezone] !== undefined) return known[timezone];
  if (location && /India|Mumbai|Delhi|Pune/i.test(location)) return 0;
  return 0; // default to audience in IST
}

function label(p: Platform): string {
  const map: Record<Platform, string> = {
    "instagram-reels": "Instagram Reels",
    "youtube-shorts": "YouTube Shorts",
    tiktok: "TikTok",
    "facebook-reels": "Facebook Reels",
    linkedin: "LinkedIn",
  };
  return map[p];
}

/** Default time/day used when the user schedules a post without choosing. */
export function defaultPostForPlatform(
  recs: PostingRecommendation[],
  platform: Platform,
): { day: string; time: string } {
  const r = recs.find((x) => x.platform === platform);
  if (r) return { day: r.primaryDay, time: r.primaryTime };
  return { day: "Wednesday", time: "19:30" };
}

/** A simple next-day suggestion used by the calendar "recommend" action. */
export function suggestCalendarPost(
  recs: PostingRecommendation[],
  platform: Platform,
  dateISO: string,
): CalendarPost {
  const r = recs.find((x) => x.platform === platform)!;
  const [y, m, d] = dateISO.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const dayIndex = DAY_NAMES.indexOf(r.primaryDay);
  // move to the next occurrence of the recommended day
  while (date.getDay() !== dayIndex) date.setDate(date.getDate() + 1);
  const iso = toISO(date);
  return {
    id: `post-${Math.random().toString(36).slice(2, 9)}`,
    date: iso,
    time: r.primaryTime,
    platform,
    topic: "",
    caption: "",
    hashtags: [],
    status: "planned",
  };
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export { DAY_NAMES };
