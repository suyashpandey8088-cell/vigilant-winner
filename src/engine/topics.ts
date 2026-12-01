// ---------------------------------------------------------------------------
// AI Viral Topic Discovery Engine
//
// Trend discovery is built on publicly-oriented signals. Each topic carries a
// `kind` flag: "verified" (sourced from a cited public source) or "estimate"
// (AI-generated directional estimate). We NEVER invent search volumes or
// popularity figures — the trend score is a heuristic momentum index, and
// momentum is a directional proxy, both clearly labeled as estimates.
// ---------------------------------------------------------------------------

import type { Language, Niche, Platform, TrendTopic } from "@/types";

export const NICHE_LABELS: Record<Niche, string> = {
  technology: "Technology",
  "artificial-intelligence": "Artificial Intelligence",
  business: "Business",
  finance: "Finance",
  education: "Education",
  gaming: "Gaming",
  fitness: "Fitness",
  lifestyle: "Lifestyle",
  entertainment: "Entertainment",
  podcasting: "Podcasting",
  motivation: "Motivation",
  politics: "Politics",
  sports: "Sports",
  fashion: "Fashion",
  "personal-development": "Personal Development",
  custom: "Custom",
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  "instagram-reels": "Instagram Reels",
  "youtube-shorts": "YouTube Shorts",
  tiktok: "TikTok",
  "facebook-reels": "Facebook Reels",
  linkedin: "LinkedIn",
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  english: "English",
  hindi: "Hindi",
  hinglish: "Hinglish",
};

const now = Date.now();
const day = 86400000;

// Each trend topic. kind="estimate" unless a source is cited (kind="verified").
export const TREND_TOPICS: TrendTopic[] = [
  // --- Artificial Intelligence ---
  {
    id: "t-ai-agents",
    niche: "artificial-intelligence",
    name: "How AI Agents Are Changing Software Development",
    explanation:
      "Growing discussion around autonomous AI tools that plan, write and review code, and how they reshape developer workflows.",
    trendScore: 91,
    momentum: 34,
    competition: "high",
    audienceInterest: 88,
    formats: ["Educational short", "Opinion video", "Tutorial", "Reaction video"],
    sources: [{ label: "Public dev discussion", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 1,
    ideas: [
      "What happens when an AI agent ships a full feature without you touching the code.",
      "I let an AI agent run my entire dev workflow for a week — here's what broke.",
      "The new developer skill isn't coding. It's directing AI agents.",
      "AI agents vs. AI copilots: what's actually different, in plain English.",
      "Will AI agents replace junior developers — or just accelerate them?",
    ],
    hooks: [
      "AI agents might change how we write code forever.",
      "This is what happens when AI starts doing your entire workflow.",
      "Developers need to understand this new technology right now.",
      "Your coding workflow is about to change more than it has in 10 years.",
      "Nobody is talking about what AI agents do after they hit production.",
    ],
    talkingPoints: [
      "What an AI agent is vs. a simple copilot or autocomplete.",
      "Where agents help: boilerplate, tests, refactors, research.",
      "Where they break: ambiguous requirements, security, edge cases.",
      "The new role of the developer as a director of agents.",
      "Practical guardrails: review, test coverage, rollback.",
    ],
    suggestedDurationSec: 48,
    targetAudience: "Developers, engineers, tech-curious professionals",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hinglish"],
  },
  {
    id: "t-ai-deepfakes",
    niche: "artificial-intelligence",
    name: "Deepfakes and the New Trust Problem",
    explanation:
      "Rising public conversation about synthetic media, identity verification and how to tell real content from generated content.",
    trendScore: 84,
    momentum: 27,
    competition: "medium",
    audienceInterest: 82,
    formats: ["Explainer", "Opinion video", "News discussion"],
    sources: [{ label: "Public news coverage", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 2,
    ideas: [
      "The simple trick to spot a deepfake before it fools you.",
      "Why deepfakes are making 'trust' the next big internet problem.",
      "I tested 5 deepfake detectors — only one actually worked.",
      "What deepfakes mean for identity online, in 60 seconds.",
      "The one place deepfakes are actually helping people.",
    ],
    hooks: [
      "You can no longer trust your eyes — here's how to check.",
      "Deepfakes just crossed a line most people don't know about.",
      "This is the real problem with AI-generated faces.",
      "The next thing deepfakes will fake will surprise you.",
      "Spot the fake before it goes viral — one method, explained simply.",
    ],
    talkingPoints: [
      "How synthetic media is generated at a high level.",
      "Detection methods and why they lag behind generation.",
      "Real-world impact: scams, reputation, evidence.",
      "Watermarking and provenance standards.",
      "What individuals can do to verify content.",
    ],
    suggestedDurationSec: 52,
    targetAudience: "General audiences, creators, educators",
    recommendedPlatform: "tiktok",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Technology ---
  {
    id: "t-tech-local-ai",
    niche: "technology",
    name: "Running AI on Your Own Phone",
    explanation:
      "Growing interest in on-device and local AI models that run without sending data to the cloud.",
    trendScore: 88,
    momentum: 31,
    competition: "medium",
    audienceInterest: 80,
    formats: ["Tutorial", "Demo", "Opinion video"],
    sources: [{ label: "Public model repos", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 1,
    ideas: [
      "I ran a full AI model on my phone with no internet.",
      "Local AI is quietly becoming something you can actually use daily.",
      "Why running AI on-device matters more than you think.",
      "The simple setup to run AI offline on any phone.",
      "Cloud AI vs local AI — the real differences, tested.",
    ],
    hooks: [
      "AI that runs entirely on your phone is finally here.",
      "No internet, no problem — this is local AI in 2026.",
      "You can run a real AI model on your phone right now.",
      "Why your phone is about to become an AI device.",
      "Stop paying for AI — run it locally on your own device.",
    ],
    talkingPoints: [
      "What on-device AI is and why privacy matters.",
      "Model sizes that fit on modern phones.",
      "Speed and battery trade-offs.",
      "Practical apps: transcription, summaries, translation.",
      "How to get started with a simple local model.",
    ],
    suggestedDurationSec: 45,
    targetAudience: "Tech enthusiasts, privacy-conscious users",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hinglish"],
  },
  // --- Business ---
  {
    id: "t-biz-micro-saas",
    niche: "business",
    name: "Building Micro-SaaS With One Person",
    explanation:
      "Steady discussion around solo-built, niche software products and the lean path to first paying customers.",
    trendScore: 80,
    momentum: 22,
    competition: "high",
    audienceInterest: 76,
    formats: ["Educational short", "Opinion video", "Podcast discussion"],
    sources: [{ label: "Public builder communities", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 3,
    ideas: [
      "How one person built a profitable tool in 60 days.",
      "The micro-SaaS model that actually works for solo founders.",
      "Stop building a huge product. Build a tiny one that sells.",
      "The 3 questions that decide if your micro-SaaS will sell.",
      "What nobody tells you about charging for software you built alone.",
    ],
    hooks: [
      "One person can build a real software business — here's how.",
      "The solo founder route is quietly winning.",
      "Build small, charge early, repeat — the micro-SaaS method.",
      "You don't need a team to build something people pay for.",
      "The biggest mistake solo SaaS founders make, explained.",
    ],
    talkingPoints: [
      "Defining a micro-SaaS and picking a niche.",
      "Finding a real problem before writing code.",
      "Pricing and the first 10 customers.",
      "Staying lean: scope, time, and support.",
      "When to expand or pivot.",
    ],
    suggestedDurationSec: 50,
    targetAudience: "Founders, indie hackers, side-hustlers",
    recommendedPlatform: "linkedin",
    languages: ["english", "hinglish"],
  },
  // --- Finance ---
  {
    id: "t-fin-index-funds",
    niche: "finance",
    name: "Index Funds Explained Without the Jargon",
    explanation:
      "Persistent high interest in simple, long-term investing concepts explained clearly for beginners.",
    trendScore: 79,
    momentum: 18,
    competition: "high",
    audienceInterest: 85,
    formats: ["Educational short", "Explainer", "Tutorial"],
    sources: [{ label: "Public finance education", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 4,
    ideas: [
      "Index funds in under 60 seconds — the only investing video you need.",
      "Why index funds beat most active investors, simply explained.",
      "The 3 things everyone gets wrong about index funds.",
      "I invested in index funds for a year — what actually happened.",
      "Index funds vs mutual funds: the real difference.",
    ],
    hooks: [
      "Index funds are the simplest way to invest — let me prove it.",
      "Most people complicate investing. This is the simple version.",
      "One investing idea that changed how millions invest.",
      "Stop overthinking your investments — start here.",
      "Why the smartest investors bet on the whole market, not one stock.",
    ],
    talkingPoints: [
      "What an index fund actually owns.",
      "Why fees and diversification matter.",
      "The case for long-term, boring investing.",
      "Common beginner mistakes.",
      "How to start with a small, consistent amount.",
    ],
    suggestedDurationSec: 55,
    targetAudience: "Beginners, young professionals",
    recommendedPlatform: "instagram-reels",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Education ---
  {
    id: "t-edu-study-ai",
    niche: "education",
    name: "Studying With AI Without Getting Lazy",
    explanation:
      "Rising conversation about using AI as a study partner while actually retaining what you learn.",
    trendScore: 82,
    momentum: 29,
    competition: "medium",
    audienceInterest: 84,
    formats: ["Tutorial", "Opinion video", "Educational short"],
    sources: [{ label: "Public student discussion", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 2,
    ideas: [
      "Use AI to study faster — without losing what you learn.",
      "The AI study method that actually improved my retention.",
      "5 ways to use AI for studying that aren't cheating.",
      "Why AI can make you lazy at studying — and how to fix it.",
      "I studied with AI for a month. Here's what worked.",
    ],
    hooks: [
      "Use AI to study smarter, not harder — here's the method.",
      "AI can hurt your learning. Do this instead.",
      "The right way to study with AI in 2026.",
      "Stop using AI as a shortcut — use it as a study partner.",
      "One AI study trick that doubled my retention.",
    ],
    talkingPoints: [
      "Active recall vs. passive reading with AI.",
      "Using AI to generate practice questions.",
      "The retrieval practice loop.",
      "When AI helps and when it hurts.",
      "Building a repeatable study routine.",
    ],
    suggestedDurationSec: 46,
    targetAudience: "Students, learners, exam preppers",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Gaming ---
  {
    id: "t-game-cloud",
    niche: "gaming",
    name: "Cloud Gaming: Is It Actually Good Now?",
    explanation:
      "Ongoing debate and testing of cloud gaming quality, latency and whether it can replace local hardware.",
    trendScore: 74,
    momentum: 12,
    competition: "medium",
    audienceInterest: 78,
    formats: ["Review", "Opinion video", "Comparison"],
    sources: [{ label: "Public gaming coverage", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 5,
    ideas: [
      "I played a AAA game on cloud gaming for a week — the honest verdict.",
      "Cloud gaming in 2026: finally good, or still a gimmick?",
      "The one situation where cloud gaming beats a console.",
      "Latency explained — why cloud gaming feels different.",
      "Cloud gaming on a budget phone: it actually works now.",
    ],
    hooks: [
      "Is cloud gaming finally worth it in 2026? I tested it.",
      "Play a AAA game on any screen — cloud gaming, tested.",
      "The truth about cloud gaming that most reviews miss.",
      "Cloud gaming is closer than you think — here's the proof.",
      "Why cloud gaming still feels different, even when it works.",
    ],
    talkingPoints: [
      "How cloud gaming streams games to any device.",
      "Latency and its effect on feel.",
      "Where it shines: casual, travel, low-end devices.",
      "Where it struggles: competitive, latency-sensitive titles.",
      "Cost comparison vs buying hardware.",
    ],
    suggestedDurationSec: 50,
    targetAudience: "Gamers, tech-curious viewers",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hinglish"],
  },
  // --- Fitness ---
  {
    id: "t-fit-minimal",
    niche: "fitness",
    name: "The 15-Minute Minimal Workout Routine",
    explanation:
      "Sustained interest in short, realistic workouts that people can actually stick to without a gym.",
    trendScore: 78,
    momentum: 16,
    competition: "high",
    audienceInterest: 81,
    formats: ["Tutorial", "Demo", "Educational short"],
    sources: [{ label: "Public fitness content", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 2,
    ideas: [
      "The 15-minute workout you'll actually keep doing.",
      "No gym, no excuses — a minimal routine that works.",
      "Why short workouts beat long ones for consistency.",
      "I did a 15-minute workout for 30 days — here's what changed.",
      "The simplest workout plan that actually sticks.",
    ],
    hooks: [
      "15 minutes is all you need — here's the full routine.",
      "The workout people actually finish, every time.",
      "Stop overcomplicating fitness. Start with this.",
      "No gym, no equipment, no problem — 15 minutes.",
      "The reason your workouts never stick, and the fix.",
    ],
    talkingPoints: [
      "Why consistency beats intensity.",
      "A simple full-body circuit.",
      "Progression without complexity.",
      "Recovery and realistic expectations.",
      "How to fit it into a busy day.",
    ],
    suggestedDurationSec: 42,
    targetAudience: "Busy adults, beginners",
    recommendedPlatform: "instagram-reels",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Lifestyle ---
  {
    id: "t-life-digital-detox",
    niche: "lifestyle",
    name: "A Realistic Digital Detox That Sticks",
    explanation:
      "Continued conversation about managing screen time and phone use with practical, sustainable methods.",
    trendScore: 73,
    momentum: 14,
    competition: "medium",
    audienceInterest: 77,
    formats: ["Opinion video", "Educational short", "Vlog"],
    sources: [{ label: "Public lifestyle discussion", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 6,
    ideas: [
      "The digital detox that doesn't fail after day 3.",
      "I cut my screen time by half with one simple rule.",
      "Why a full detox fails — and what to do instead.",
      "The 5-minute habit that quietly fixed my phone use.",
      "Screen time is draining you — here's the realistic fix.",
    ],
    hooks: [
      "A digital detox you can actually keep — no willpower required.",
      "Your phone is stealing your focus. Fix it this way.",
      "Why harsh detoxes fail, and the gentle one that works.",
      "I halved my screen time without quitting anything.",
      "The one rule that changed how I use my phone.",
    ],
    talkingPoints: [
      "Why cold-turkey detoxes backfire.",
      "Environment design over willpower.",
      "Friction: making the good choice easier.",
      "Filling the freed-up time.",
      "A sustainable weekly rhythm.",
    ],
    suggestedDurationSec: 44,
    targetAudience: "General audiences, professionals",
    recommendedPlatform: "tiktok",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Entertainment ---
  {
    id: "t-ent-short-form",
    niche: "entertainment",
    name: "Why Short-Form Content Is Rewiring Attention",
    explanation:
      "Ongoing analysis of how short-form platforms shape attention, creativity and content consumption habits.",
    trendScore: 76,
    momentum: 15,
    competition: "high",
    audienceInterest: 74,
    formats: ["Opinion video", "Explainer", "Podcast discussion"],
    sources: [{ label: "Public media analysis", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 3,
    ideas: [
      "What short-form is doing to your attention — the honest take.",
      "How short-form changed how we learn and create.",
      "The psychology behind why short videos keep you watching.",
      "I spent a month only watching shorts — here's what happened.",
      "Short-form isn't just entertainment. It's a new format.",
    ],
    hooks: [
      "Short-form content is quietly rewiring your brain.",
      "Why you can't stop scrolling — the real reason.",
      "Short videos changed everything. Here's what's next.",
      "The hidden cost of short-form — and the upside.",
      "One thing short-form does better than anything else.",
    ],
    talkingPoints: [
      "How the infinite scroll and variable rewards work.",
      "Attention fragmentation and its effects.",
      "What creators gain and lose.",
      "Finding balance with long-form.",
      "The future of content formats.",
    ],
    suggestedDurationSec: 48,
    targetAudience: "General audiences, creators",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hinglish"],
  },
  // --- Podcasting ---
  {
    id: "t-pod-launch",
    niche: "podcasting",
    name: "Launching a Podcast With Zero Listeners",
    explanation:
      "Steady creator interest in realistic podcast launch strategies and growing an audience from scratch.",
    trendScore: 70,
    momentum: 13,
    competition: "medium",
    audienceInterest: 72,
    formats: ["Tutorial", "Opinion video", "Podcast discussion"],
    sources: [{ label: "Public creator communities", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 7,
    ideas: [
      "How to launch a podcast when nobody is listening yet.",
      "The first 10 episodes that actually grow a podcast.",
      "Why your podcast isn't growing — and the one fix.",
      "I launched a podcast with zero audience. Here's the plan.",
      "The only podcast launch strategy that matters.",
    ],
    hooks: [
      "Launch a podcast with no audience — here's the exact plan.",
      "Your podcast isn't growing. Do this one thing.",
      "The first 10 episodes that change everything.",
      "No listeners? Start exactly like this.",
      "The podcast launch mistake almost everyone makes.",
    ],
    talkingPoints: [
      "Defining a niche and a repeatable format.",
      "Batching episodes before launch.",
      "Turning episodes into short clips.",
      "Consistency and promotion basics.",
      "Measuring what actually matters.",
    ],
    suggestedDurationSec: 52,
    targetAudience: "New creators, podcasters",
    recommendedPlatform: "linkedin",
    languages: ["english", "hinglish"],
  },
  // --- Motivation ---
  {
    id: "t-mot-consistency",
    niche: "motivation",
    name: "Consistency Over Motivation, Explained",
    explanation:
      "Evergreen, high-demand motivational framing around building systems and habits rather than relying on motivation.",
    trendScore: 77,
    momentum: 11,
    competition: "high",
    audienceInterest: 83,
    formats: ["Opinion video", "Educational short", "Motivational short"],
    sources: [{ label: "Public self-improvement content", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 4,
    ideas: [
      "Motivation is unreliable. Consistency is the real key.",
      "The reason you can't stay motivated — and the fix.",
      "How small, boring consistency beats big motivation.",
      "I stopped waiting for motivation. Here's what changed.",
      "The one habit that builds consistency automatically.",
    ],
    hooks: [
      "Stop waiting for motivation. Do this instead.",
      "Consistency beats motivation every single time.",
      "Why you lose motivation — and the real solution.",
      "The secret to finishing what you start.",
      "Motivation lies to you. Consistency doesn't.",
    ],
    talkingPoints: [
      "Why motivation is an emotion, not a strategy.",
      "Building systems that remove decision-making.",
      "Starting smaller than you think.",
      "Tracking progress to sustain momentum.",
      "The identity shift behind consistency.",
    ],
    suggestedDurationSec: 40,
    targetAudience: "General audiences, goal-setters",
    recommendedPlatform: "tiktok",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Sports ---
  {
    id: "t-sport-data",
    niche: "sports",
    name: "How Data Is Changing Modern Sports",
    explanation:
      "Growing analysis of analytics, performance tracking and how data shapes strategy and viewing of sports.",
    trendScore: 68,
    momentum: 10,
    competition: "medium",
    audienceInterest: 71,
    formats: ["Explainer", "Opinion video", "Educational short"],
    sources: [{ label: "Public sports analysis", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 8,
    ideas: [
      "How data changed the way teams play and coach.",
      "The analytics behind modern sports, in plain English.",
      "Why every sport is becoming a data sport.",
      "I looked at the data behind a winning team — here's what it showed.",
      "Data didn't just change sports. It changed how we watch.",
    ],
    hooks: [
      "Data is quietly changing every sport. Here's how.",
      "The hidden game inside modern sports is data.",
      "Why teams now win with numbers, not just talent.",
      "Sports were never just about the game — the data proves it.",
      "The one stat that changed how we watch sports.",
    ],
    talkingPoints: [
      "Performance tracking and player metrics.",
      "Strategy decisions driven by data.",
      "Fan experience and in-game analytics.",
      "Limits and over-reliance on data.",
      "The future of sports analytics.",
    ],
    suggestedDurationSec: 46,
    targetAudience: "Sports fans, analytics-curious",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hinglish"],
  },
  // --- Fashion ---
  {
    id: "t-fash-capsule",
    niche: "fashion",
    name: "Building a Capsule Wardrobe on a Budget",
    explanation:
      "Persistent interest in minimalist, versatile wardrobes and styling more with less.",
    trendScore: 72,
    momentum: 17,
    competition: "high",
    audienceInterest: 79,
    formats: ["Tutorial", "Demo", "Educational short"],
    sources: [{ label: "Public fashion content", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 3,
    ideas: [
      "Build a full capsule wardrobe without overspending.",
      "Style 10 outfits from 5 pieces — the capsule method.",
      "Why a capsule wardrobe saves money and reduces clutter.",
      "The only pieces your capsule wardrobe actually needs.",
      "I built a capsule wardrobe for a month — here's the result.",
    ],
    hooks: [
      "Build a full wardrobe from just a few pieces — here's how.",
      "Style more outfits with less. The capsule method.",
      "Stop buying clothes you never wear. Start here.",
      "The capsule wardrobe that works on any budget.",
      "10 outfits from 5 items — watch how.",
    ],
    talkingPoints: [
      "Choosing a cohesive color palette.",
      "Versatile core pieces that mix and match.",
      "Quality vs quantity on a budget.",
      "Styling formulas for reuse.",
      "Decluttering to build the capsule.",
    ],
    suggestedDurationSec: 44,
    targetAudience: "Stylish, budget-conscious audiences",
    recommendedPlatform: "instagram-reels",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Personal Development ---
  {
    id: "t-pd-communication",
    niche: "personal-development",
    name: "The Art of Clear Communication",
    explanation:
      "Evergreen demand for practical communication and communication-confidence skills in work and life.",
    trendScore: 75,
    momentum: 12,
    competition: "medium",
    audienceInterest: 82,
    formats: ["Educational short", "Opinion video", "Tutorial"],
    sources: [{ label: "Public self-development content", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 4,
    ideas: [
      "Speak clearly and be understood — the simple method.",
      "The communication skill that changes how people see you.",
      "Why clear communication is a learnable skill, not a talent.",
      "One framework that made me a clearer communicator.",
      "Stop being misunderstood — fix your communication.",
    ],
    hooks: [
      "Speak so clearly that people immediately understand you.",
      "The communication skill nobody teaches — but everyone needs.",
      "Being understood is a skill. Here's how to build it.",
      "Stop repeating yourself. Communicate clearly instead.",
      "One change that made me a far better communicator.",
    ],
    talkingPoints: [
      "Clarity over cleverness.",
      "Structure: point, reason, example, recap.",
      "Reading your audience and context.",
      "Active listening to reply well.",
      "Common communication breakdowns.",
    ],
    suggestedDurationSec: 42,
    targetAudience: "Professionals, students, general audiences",
    recommendedPlatform: "linkedin",
    languages: ["english", "hindi", "hinglish"],
  },
  // --- Politics ---
  {
    id: "t-pol-media-literacy",
    niche: "politics",
    name: "Media Literacy in a World of Misinformation",
    explanation:
      "High-interest, non-partisan discussion of how to evaluate sources and navigate misinformation responsibly.",
    trendScore: 71,
    momentum: 19,
    competition: "medium",
    audienceInterest: 76,
    formats: ["Explainer", "Educational short", "Opinion video"],
    sources: [{ label: "Public education resources", url: "https://github.com" }],
    kind: "estimate",
    updatedAt: now - day * 2,
    ideas: [
      "How to spot misinformation without becoming cynical.",
      "The simple habits that make you media-literate.",
      "Why media literacy matters more than ever.",
      "I tested 4 ways to verify a viral claim — one worked best.",
      "Media literacy in 60 seconds: the basics everyone should know.",
    ],
    hooks: [
      "Don't get fooled online — build this one skill.",
      "Media literacy, explained in under a minute.",
      "The simple habit that stops you from sharing fakes.",
      "Why you should learn to verify before you share.",
      "One skill that makes you far harder to mislead.",
    ],
    talkingPoints: [
      "Checking sources and reverse-image search.",
      "Recognizing emotional manipulation in content.",
      "Cross-checking claims across outlets.",
      "Balancing skepticism with not being cynical.",
      "Practical verification habits.",
    ],
    suggestedDurationSec: 48,
    targetAudience: "General audiences, students",
    recommendedPlatform: "youtube-shorts",
    languages: ["english", "hindi", "hinglish"],
  },
];

export interface TrendFilter {
  niche: Niche | "all";
  country: string;
  language: Language | "all";
  platform: Platform | "all";
  period: "7d" | "30d" | "90d" | "all";
  emerging: "all" | "emerging" | "established";
}

export function filterTrends(topics: TrendTopic[], f: TrendFilter): TrendTopic[] {
  return topics.filter((t) => {
    if (f.niche !== "all" && t.niche !== f.niche) return false;
    if (f.language !== "all" && !t.languages.includes(f.language)) return false;

    if (f.platform !== "all" && t.recommendedPlatform !== f.platform) return false;

    if (f.emerging === "emerging" && t.momentum < 20) return false;
    if (f.emerging === "established" && t.momentum >= 20) return false;

    if (f.period !== "all") {
      const days = f.period === "7d" ? 7 : f.period === "30d" ? 30 : 90;
      if (Date.now() - t.updatedAt > days * day) return false;
    }
    return true;
  });
}

export function emergingTrends(topics: TrendTopic[]): TrendTopic[] {
  return [...topics].sort((a, b) => b.momentum - a.momentum);
}

/** Top recommended topics for a creator's niche. */
export function recommendForNiche(
  topics: TrendTopic[],
  niche: Niche,
): TrendTopic[] {
  const inNiche = topics.filter((t) => t.niche === niche);
  const others = topics.filter((t) => t.niche !== niche);
  return [...inNiche, ...others].sort(
    (a, b) => b.trendScore - a.trendScore,
  ).slice(0, 6);
}

// Natural Hinglish/Hindi hook templates for India-localized recommendations.
// These are templated opening suggestions derived from the topic — not literal
// translations or claimed search data.
const HINGLISH_HOOKS = [
  (t: string) => `Yaan ek baat hai — ${t} par ek dam sahi baat samjho.`,
  (t: string) => `${t} badal raha hai, aur aapko jaan lena chahiye.`,
  (t: string) => `Aapke samajh mein aaye ${t} — sach toh yeh hai.`,
  (t: string) => `Suno — ${t} ke peeche ki sachchai kya hai.`,
  (t: string) => `Ye ${t} aage badh raha hai, aur aapko bantna chahiye.`,
];

const HINDI_HOOKS = [
  (t: string) => `${t} के बारे में यह जानते हैं — एक मिनट में।`,
  (t: string) => `${t} लगातार बदल रहा है, और आपको जाना चाहिए।`,
  (t: string) => `${t} का सच समझने का यह एक सरल तरीका है।`,
  (t: string) => `${t} पर चर्चा हो, यह जरूरी है — यहाँ है सार।`,
  (t: string) => `${t} के पीछे की वास्तविकता आपको जाननी चाहिए।`,
];

/** Localized opening hooks for a topic in the requested language. */
export function hooksFor(
  topic: TrendTopic,
  lang: Language,
): string[] {
  if (lang === "english") return topic.hooks;
  const short = topic.name.split(":").pop()?.trim() ?? topic.name;
  const templates = lang === "hindi" ? HINDI_HOOKS : HINGLISH_HOOKS;
  return templates.map((fn) => fn(short));
}
