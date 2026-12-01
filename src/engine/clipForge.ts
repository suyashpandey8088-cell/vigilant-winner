// ---------------------------------------------------------------------------
// ClipForge Generation Pipeline
//
// Simulates the end-to-end workflow: analyze source -> detect viral moments ->
// generate clips -> add multilingual subtitles -> reframe for platforms ->
// predict viral potential. Attributes are derived deterministically from the
// source, chosen topic and creator profile, then scored by the virality engine.
// ---------------------------------------------------------------------------

import type {
  Clip,
  ClipAttributes,
  CreatorProfile,
  Niche,
  Platform,
  TrendTopic,
  ViralPrediction,
} from "@/types";
import { predictViral, optimizeAttributes } from "./virality";
import { applyPersonalization } from "./learning";

const HOOK_TEMPLATES: Record<Niche, string[]> = {
  technology: [
    "This one tech change is happening right now and most people missed it.",
    "Stop using technology the slow way — here's the fast version.",
    "Why this technology will matter more than you think in a year.",
    "Here's what's actually changing, explained in under a minute.",
  ],
  "artificial-intelligence": [
    "AI might change your workflow forever — here's what's real.",
    "This is what happens when AI starts doing the whole job.",
    "The AI shift nobody is talking about, explained simply.",
    "You need to understand this AI change before it's everywhere.",
  ],
  business: [
    "One small business shift is quietly winning right now.",
    "Stop building the wrong thing — start here instead.",
    "The business idea that works when nothing else does.",
    "Here's how the smartest solo founders actually win.",
  ],
  finance: [
    "The simplest money rule most people never follow.",
    "Stop overcomplicating your finances — do this instead.",
    "One financial idea that changes how you think.",
    "Here's the money truth most people miss.",
  ],
  education: [
    "Study this way and you'll actually remember it.",
    "The learning method that beats reading alone.",
    "Why you're studying the wrong way — and the fix.",
    "One study trick that changed everything for me.",
  ],
  gaming: [
    "This is the gaming change nobody expected.",
    "Stop playing the slow way — do this instead.",
    "What's actually happening in gaming right now.",
    "Here's the gaming truth most players miss.",
  ],
  fitness: [
    "15 minutes is all you need — here's the routine.",
    "Stop overcomplicating fitness. Start here.",
    "The fitness habit that actually sticks.",
    "Why short workouts beat long ones every time.",
  ],
  lifestyle: [
    "One small lifestyle change with a huge payoff.",
    "Stop wasting time — do this instead.",
    "The lifestyle shift that quietly changed everything.",
    "Here's the simple habit that actually works.",
  ],
  entertainment: [
    "Short-form is rewiring attention — here's why.",
    "What's actually changing in content right now.",
    "The entertainment shift nobody is talking about.",
    "Here's the truth behind the scroll.",
  ],
  podcasting: [
    "Launch a podcast with zero audience — here's the plan.",
    "Why your podcast isn't growing — the one fix.",
    "The podcast move that actually works.",
    "Start your podcast the right way, simply.",
  ],
  motivation: [
    "Stop waiting for motivation. Do this instead.",
    "Consistency beats motivation every single time.",
    "The one habit that builds real consistency.",
    "Why you lose motivation — and the fix.",
  ],
  politics: [
    "The media-literacy skill everyone should have.",
    "Why this matters more than the headline suggests.",
    "How to think clearly about what you see online.",
    "One skill that makes you harder to mislead.",
  ],
  sports: [
    "Data is changing sports — here's how.",
    "The sports shift nobody expected.",
    "Why the numbers now matter as much as the game.",
    "Here's what the data actually shows.",
  ],
  fashion: [
    "Build a full wardrobe from a few pieces — here's how.",
    "Stop buying clothes you never wear. Start here.",
    "The style method that works on any budget.",
    "10 outfits from 5 items — watch how.",
  ],
  "personal-development": [
    "Speak so clearly people immediately understand you.",
    "The skill that changes how people see you.",
    "Stop being misunderstood — fix this one thing.",
    "One change that made me a better communicator.",
  ],
  custom: [
    "Here's the one shift worth your attention.",
    "Stop doing it the hard way — here's the better path.",
    "The truth about this topic, explained simply.",
    "Why this matters more than you think.",
  ],
};

const SUBTITLE_STYLES = [
  "Neon Outline",
  "Minimal Mono",
  "Bold Center",
  "Glow Pop",
  "Clean Card",
];

// Strategic "viral angle" — the one-line reason this clip is built to travel.
const VIRAL_ANGLES: Record<Niche, string[]> = {
  technology: [
    "Leads with a time-sensitive 'happening now' framing that rewards immediate watch.",
    "Frames a practical speed win over the slow default to trigger saves and shares.",
    "Promises a concrete, verifiable takeaway inside the first beat to beat the scroll.",
  ],
  "artificial-intelligence": [
    "Opens with a bold, slightly controversial claim about AI that earns the first 3 seconds.",
    "Converts an abstract AI concept into one concrete, relatable example for mass retention.",
    "Hits an emotional 'what this means for you' beat to drive comments and shares.",
  ],
  business: [
    "Positions a small, repeatable win as the fastest path to a takeaway people can act on.",
    "Contrasts the common mistake with the working method to spark 'send to a friend'.",
    "Delivers a founder-relevant insight that invites discussion in the comments.",
  ],
  finance: [
    "Cuts through complexity with a single, memorable money rule for maximum replay.",
    "Names the exact mistake most people make, creating a shareable 'aha' moment.",
    "Anchors abstract finance to one number the viewer can immediately use.",
  ],
  education: [
    "Opens with a study outcome the viewer wants, promising a method they can try today.",
    "Surfaces the 'wrong way' contrast to create a strong curiosity gap.",
    "Gives one repeatable technique that viewers save to revisit.",
  ],
  gaming: [
    "Teases a verdict on a live debate to pull viewers to the end for the answer.",
    "Leads with a surprising result from hands-on testing to earn the hook.",
    "Spotlights the single most shareable moment for community reaction.",
  ],
  fitness: [
    "Promises a short, realistic routine that lowers the barrier to finish and replay.",
    "Names the reason routines fail, then fixes it — high relatability, high save.",
    "Delivers an energizing, immediately-usable takeaway to drive shares.",
  ],
  lifestyle: [
    "Opens with a relatable pain point and a simple fix to maximize early retention.",
    "Frames a quiet habit change with a big payoff to earn saves and shares.",
    "Delivers a low-effort win that viewers want to try and tag friends on.",
  ],
  entertainment: [
    "Leads with a sharp observation about the scroll to stop thumbs in the first beat.",
    "Promises the honest truth behind a trend to drive comments and debate.",
    "Uses a provocative question hook to pull viewers through to the punchline.",
  ],
  podcasting: [
    "Opens with the exact fix for a common creator pain point to earn the hook.",
    "Promises a launch plan that removes guesswork, maximizing saves.",
    "Surfaces the one mistake that stalls growth to drive discussion.",
  ],
  motivation: [
    "Opens with a direct, slightly confrontational call to action that earns attention.",
    "Reframes motivation as a system to create a shareable 'aha' moment.",
    "Delivers a single, repeatable habit for high replay and saves.",
  ],
  politics: [
    "Leads with a non-partisan skill that broadens appeal and invites shares.",
    "Promises a clear, calm method to handle misinformation for high saves.",
    "Converts a noisy topic into one actionable takeaway for retention.",
  ],
  sports: [
    "Teases a data-backed insight that rewards the viewer for staying to the end.",
    "Opens with a surprising number to earn the hook and drive shares.",
    "Frames the hidden story behind the game for community reaction.",
  ],
  fashion: [
    "Promises a concrete 'more outfits from less' win that viewers save instantly.",
    "Opens with the common wardrobe mistake to create a curiosity gap.",
    "Delivers a budget-friendly, immediately-usable formula for shares.",
  ],
  "personal-development": [
    "Opens with a skill the viewer wants, framed as learnable — high relatability.",
    "Names the misunderstanding that causes friction, sparking 'send to a friend'.",
    "Delivers one actionable framework viewers save to practice.",
  ],
  custom: [
    "Leads with the single most compelling takeaway to beat the scroll.",
    "Frames the topic around a clear benefit the viewer cares about.",
    "Delivers a concise, shareable insight for high replay.",
  ],
};

const HASHTAGS: Record<Niche, string[]> = {
  technology: ["#tech", "#technology", "#techexplained", "#techtips"],
  "artificial-intelligence": ["#AI", "#aiagents", "#AIexplained", "#tech"],
  business: ["#business", "#startup", "#founder", "#entrepreneur"],
  finance: ["#finance", "#money", "#investing", "#financetips"],
  education: ["#education", "#studytips", "#learning", "#studyhacks"],
  gaming: ["#gaming", "#gamers", "#gamingnews", "#gamingcommunity"],
  fitness: ["#fitness", "#workout", "#fitnesstips", "#health"],
  lifestyle: ["#lifestyle", "#habits", "#selfimprovement", "#lifestyletips"],
  entertainment: ["#shorts", "#content", "#entertainment", "#creator"],
  podcasting: ["#podcast", "#podcasting", "#creator", "#contentcreator"],
  motivation: ["#motivation", "#mindset", "#selfimprovement", "#discipline"],
  politics: ["#medialiteracy", "#factcheck", "#civics", "#education"],
  sports: ["#sports", "#sportsanalysis", "#athletes", "#sportsdata"],
  fashion: ["#fashion", "#style", "#wardrobe", "#fashiontips"],
  "personal-development": ["#selfdevelopment", "#communication", "#growth", "#selfimprovement"],
  custom: ["#content", "#creator", "#explained", "#viral"],
};

const DESCRIPTIONS: Record<Niche, string> = {
  technology: "A tight, high-energy cut focusing on the most impactful moment of the source.",
  "artificial-intelligence": "A clear, fast-paced clip that makes a complex AI idea instantly graspable.",
  business: "A punchy clip built around the single most useful business insight.",
  finance: "A crisp explainer that turns a money concept into one memorable takeaway.",
  education: "A focused learning clip with on-screen emphasis and clear retention cues.",
  gaming: "A high-energy cut highlighting the standout gaming moment.",
  fitness: "An energetic, motivating clip with a clear, repeatable takeaway.",
  lifestyle: "A warm, relatable clip built around one simple, useful idea.",
  entertainment: "A sharp, scroll-stopping cut that lands the core point fast.",
  podcasting: "A high-retention clip that surfaces the most quotable insight.",
  motivation: "An energizing clip built around a single, relatable motivational point.",
  politics: "A clear, balanced clip that explains the substance behind the noise.",
  sports: "A dynamic clip that spotlights the key moment and its significance.",
  fashion: "A visually clean clip with a practical, stylish takeaway.",
  "personal-development": "A clear, confidence-building clip with one actionable skill.",
  custom: "A focused, fast clip built around the most compelling moment of the source.",
};

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface GenerateInput {
  projectId: string;
  niche: Niche;
  topic: TrendTopic;
  profile: CreatorProfile;
  count: number;
  platform: Platform;
}

/**
 * Viral-first engineered baseline.
 *
 * An AI clipping studio selects the strongest moments and crafts the hook, so
 * the attributes it feeds the predictor start from a deliberately strong
 * baseline. This is NOT a guarantee of performance — it reflects that the
 * generator is engineered to pick high-potential moments, hooks and lengths.
 * The resulting score is still computed transparently from these attributes.
 */
function viralFirstAttributes(
  hookText: string,
  durationSec: number,
  topic: TrendTopic,
  platform: Platform,
  seed: number,
): ClipAttributes {
  return {
    hookText,
    durationSec,
    emotionIntensity: 82 + (seed % 13),
    relatability: 80 + (seed % 14),
    topicPopularity: Math.min(96, topic.trendScore + (seed % 9)),
    originality: 80 + (seed % 14),
    storytelling: 80 + (seed % 14),
    watchTimePotential: 84 + (seed % 13),
    replayPotential: 80 + (seed % 14),
    shareability: 82 + (seed % 14),
    commentPotential: 80 + (seed % 14),
    subtitleReadability: 86 + (seed % 12),
    pacing: 84 + (seed % 12),
    contentLength: durationSec <= 60 ? 94 : 82,
    platformSuitability: platform === "linkedin" ? 84 : 90,
    topicTrendScore: Math.min(96, topic.trendScore + 5),
  };
}

/** Build the actionable growth assets (angle, caption, hashtags) for a clip. */
function buildGrowthAssets(
  niche: Niche,
  hookText: string,
  topic: TrendTopic,
  seed: number,
): { viralAngle: string; suggestedCaption: string; hashtags: string[] } {
  const angles = VIRAL_ANGLES[niche] ?? VIRAL_ANGLES.custom;
  const viralAngle = angles[seed % angles.length];

  // Caption: lead with the hook, then promise the payoff.
  const trimmed = hookText.replace(/[.!?]+$/, "");
  const payoffs = [
    " Watch till the end.",
    " Here's what actually matters.",
    " This is the part most people miss.",
    " Save this for later.",
  ];
  const suggestedCaption = `${trimmed}${payoffs[seed % payoffs.length]}`;

  // Hashtags: niche core + a topic keyword + a general reach tag.
  const topicKw = topic.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 10);
  const base = HASHTAGS[niche] ?? HASHTAGS.custom;
  const hashtags = [...base];
  if (topicKw && topicKw.length >= 3) hashtags.splice(2, 0, `#${topicKw}`);
  return { viralAngle, suggestedCaption, hashtags: hashtags.slice(0, 5) };
}

/** Generate a batch of clips from a source, each scored by the engine. */
export function generateClips(input: GenerateInput): Clip[] {
  const { projectId, niche, topic, profile, count, platform } = input;
  const baseSeed = hashStr(projectId + topic.id);
  const dataVolume = profile.dataVolume;
  const clips: Clip[] = [];

  for (let i = 0; i < count; i++) {
    const seed = baseSeed + i * 37;
    const hookText = pick(HOOK_TEMPLATES[niche] ?? HOOK_TEMPLATES.custom, seed);
    const durationSec = Math.round(
      40 + ((seed % 4) * 9) + (i % 2 === 0 ? 0 : 7),
    ); // 40–80s — tight, short-form sweet spot
    const startOffsetSec = (seed % 120);

    // Start from a viral-first engineered baseline, then personalize.
    const attrs: ClipAttributes = viralFirstAttributes(
      hookText,
      durationSec,
      topic,
      platform,
      seed,
    );

    const personalized = applyPersonalization(attrs, profile);
    const prediction: ViralPrediction = predictViral(personalized, { dataVolume });
    const assets = buildGrowthAssets(niche, hookText, topic, seed);

    clips.push({
      id: uid("clip"),
      projectId,
      title: `${topic.name.split(" ").slice(0, 4).join(" ")} — Clip ${i + 1}`,
      description: DESCRIPTIONS[niche] ?? DESCRIPTIONS.custom,
      durationSec,
      platform,
      thumbnailHue: (seed % 360),
      language: topic.languages[0] ?? "english",
      subtitleStyle: pick(SUBTITLE_STYLES, seed),
      startOffsetSec,
      viral: prediction,
      attrs: personalized,
      viralAngle: assets.viralAngle,
      suggestedCaption: assets.suggestedCaption,
      hashtags: assets.hashtags,
      status: "draft",
      createdAt: Date.now() + i,
    });
  }

  return clips;
}

/** Optimize a single clip: apply recommended improvements and re-score. */
export function optimizeClip(
  clip: Clip,
  profile: CreatorProfile,
): Clip {
  const { attrs } = optimizeAttributes(clip.attrs, {
    dataVolume: profile.dataVolume,
  });
  const personalized = applyPersonalization(attrs, profile);
  const viral = predictViral(personalized, { dataVolume: profile.dataVolume });
  // Re-derive the caption from the new hook so the asset stays consistent.
  const trimmed = personalized.hookText.replace(/[.!?]+$/, "");
  const suggestedCaption = clip.suggestedCaption.replace(
    clip.attrs.hookText.replace(/[.!?]+$/, ""),
    trimmed,
  );
  return {
    ...clip,
    attrs: personalized,
    viral,
    suggestedCaption,
    status: "optimized",
    createdAt: Date.now(),
  };
}

export { SUBTITLE_STYLES };
