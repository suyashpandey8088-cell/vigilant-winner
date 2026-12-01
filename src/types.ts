// ---------------------------------------------------------------------------
// ClipForge AI — shared domain types
// ---------------------------------------------------------------------------

export type Niche =
  | "technology"
  | "artificial-intelligence"
  | "business"
  | "finance"
  | "education"
  | "gaming"
  | "fitness"
  | "lifestyle"
  | "entertainment"
  | "podcasting"
  | "motivation"
  | "politics"
  | "sports"
  | "fashion"
  | "personal-development"
  | "custom";

export type Platform =
  | "instagram-reels"
  | "youtube-shorts"
  | "tiktok"
  | "facebook-reels"
  | "linkedin";

export type Language = "english" | "hindi" | "hinglish";

export type TrendKind = "verified" | "estimate";

// --- Virality ---------------------------------------------------------------

export type ViralFactor =
  | "hook"
  | "emotion"
  | "relatability"
  | "topicPopularity"
  | "originality"
  | "storytelling"
  | "watchTime"
  | "replay"
  | "shareability"
  | "comments"
  | "subtitles"
  | "pacing"
  | "length"
  | "platform"
  | "trends";

export interface FactorScore {
  factor: ViralFactor;
  label: string;
  score: number; // 0-100
  note: string;
}

export type PerformanceCategory = "low" | "moderate" | "high" | "very-high";

export interface ViralPrediction {
  score: number; // 0-100
  category: PerformanceCategory;
  factors: FactorScore[];
  explanation: string;
  improvements: string[];
  // Calibrated probability is only enabled once enough real data exists.
  calibrated: boolean;
  confidence: number; // 0-100
  predictedEngagement?: {
    min: number;
    max: number;
    basis: "calibrated" | "estimate";
  };
}

// --- Clips & projects -------------------------------------------------------

/** Structured attributes used as input to the virality prediction engine. */
export interface ClipAttributes {
  hookText: string;
  durationSec: number;
  emotionIntensity: number; // 0-100
  relatability: number; // 0-100
  topicPopularity: number; // 0-100
  originality: number; // 0-100
  storytelling: number; // 0-100
  watchTimePotential: number; // 0-100
  replayPotential: number; // 0-100
  shareability: number; // 0-100
  commentPotential: number; // 0-100
  subtitleReadability: number; // 0-100
  pacing: number; // 0-100 (cut/movement density)
  contentLength: number; // 0-100 (fit for short-form)
  platformSuitability: number; // 0-100
  topicTrendScore: number; // 0-100
}

export interface Clip {
  id: string;
  projectId: string;
  title: string;
  description: string;
  durationSec: number;
  platform: Platform;
  thumbnailHue: number;
  language: Language;
  subtitleStyle: string;
  startOffsetSec: number;
  viral: ViralPrediction;
  attrs: ClipAttributes;
  // Actionable growth assets — the strategic angle that gives the clip its
  // best shot at performing, plus ready-to-use caption and hashtags.
  viralAngle: string;
  suggestedCaption: string;
  hashtags: string[];
  status: "draft" | "optimized" | "published";
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  niche: Niche;
  source: "upload" | "url";
  sourceLabel: string;
  durationSec: number;
  clips: string[]; // clip ids
  createdAt: number;
}

// --- Trends -----------------------------------------------------------------

export interface TrendTopic {
  id: string;
  niche: Niche;
  name: string;
  explanation: string;
  trendScore: number; // heuristic momentum index, explicitly an estimate
  momentum: number; // % change proxy, labeled estimate
  competition: "low" | "medium" | "high";
  audienceInterest: number; // 0-100 estimate
  formats: string[];
  sources: { label: string; url: string }[];
  kind: TrendKind;
  updatedAt: number;
  ideas: string[]; // 5 video ideas
  hooks: string[]; // 5 opening hooks
  talkingPoints: string[];
  suggestedDurationSec: number;
  targetAudience: string;
  recommendedPlatform: Platform;
  languages: Language[];
}

// --- Calendar & posting -----------------------------------------------------

export interface CalendarPost {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  time: string; // HH:mm
  platform: Platform;
  topic: string;
  clipId?: string;
  caption: string;
  hashtags: string[];
  status: "planned" | "published";
  note?: string;
}

export interface PostingRecommendation {
  platform: Platform;
  primaryDay: string;
  primaryTime: string;
  alternatives: { day: string; time: string }[];
  confidence: number;
  basis: "personalized" | "general-hypothesis";
  explanation: string;
}

/** Aggregated posting-time engagement buckets used to personalize the predictor. */
export interface HistoricalBucket {
  platform: Platform;
  // Map of "dayIndex:HH:00" -> average engagement score 0-100
  windows: Record<string, number>;
}

// --- Performance learning --------------------------------------------------

export interface PerformanceRecord {
  id: string;
  clipId?: string;
  title: string;
  platform: Platform;
  date: string;
  time?: string; // HH:MM posting time, when known
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  avgWatchSec: number;
  retention: number; // %
  followerGrowth: number;
  predictedScore?: number;
}

export interface AccuracyPoint {
  date: string;
  predicted: number;
  actual: number;
}

// --- Competitors ------------------------------------------------------------

export interface Competitor {
  id: string;
  url: string;
  name: string;
  niche: Niche;
  themes: string[];
  frequency: string;
  publicEngagement: string;
  recurringFormats: string[];
  commonHooks: string[];
  attentionTopics: string[];
  opportunities: string[];
  analyzedAt: number;
  note: string;
}

// --- Creator profile (personalization) --------------------------------------

export interface CreatorProfile {
  niche: Niche;
  nicheLabel: string;
  platforms: Platform[];
  preferredDurationSec: number;
  timezone: string;
  audienceLocation: string;
  audienceLanguage: Language;
  bestTopics: string[];
  successfulHooks: string[];
  connectedAccounts: { platform: Platform; connected: boolean }[];
  dataVolume: number; // number of performance records available
}
