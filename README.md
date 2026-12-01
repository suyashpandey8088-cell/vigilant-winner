# ClipForge AI — Viral Intelligence & Content Growth Engine

ClipForge AI is an AI-powered content growth platform that combines a clipping
studio with a content strategist and social-media growth assistant. It works
**across every niche** — technology, business, finance, education, gaming,
fitness, lifestyle, entertainment, and more — not just one topic area. It
generates clips from a source video, predicts each clip's **Viral Potential
Score**, explains the score, suggests improvements, discovers trending topics,
generates content ideas and hooks, recommends posting schedules, and learns
from real performance data over time.

> **Clean start, no demo content.** The workspace opens empty — there are no
> preset projects, clips, calendar posts, or metrics. You create everything
> yourself. The trend library is reference discovery data, not projects.

> **Transparency first.** Scores are *heuristic, directional* **Viral Potential
> Scores** — not guaranteed outcomes. Calibrated probability estimates activate
> only after enough validated historical performance data. Trend figures are
> directional estimates, never invented search volumes. No private platform
> analytics are accessed without authorized API access.

## Features

### 1. AI Virality Prediction Engine
Every generated clip receives a 0–100 score across **15 factors**: hook strength,
emotional engagement, relatability, topic popularity, originality, storytelling,
watch-time potential, replay potential, shareability, comment potential,
subtitle readability, pacing, content length, platform suitability, and topic
trends. Each score includes:

- An overall **Viral Potential Score** and category (Low / Moderate / High /
  Very High).
- Individual category scores (Hook Strength, Retention Potential, Shareability,
  Topic Trend, Platform Fit, Confidence).
- A plain-language **AI explanation**.
- **Improvement suggestions** and an **"Optimize This Clip"** action that
  applies the recommendations and regenerates a higher-scored version.
- A **predicted engagement range** — shown only once sufficient calibrated data
  exists.

### 2. Historical Performance Learning
Connect accounts (placeholder for authorized API access) or enter performance
data manually: views, likes, comments, shares, saves, average watch duration,
retention rate, and follower growth. The system compares predictions with
actual results, builds a feedback loop, and personalizes the engine around your
niche, audience, best topics, preferred duration, successful hooks, and
platform-specific performance.

### 3. AI Viral Topic Discovery ("Discover Trends")
A dedicated dashboard that surfaces trending topics, emerging discussions,
popular categories, frequently asked questions, industry developments, viral
formats, seasonal opportunities, and search interest. Each **Trend Discovery
Card** shows topic name, explanation, trend score, momentum, competition,
audience interest, suggested formats, source links, and last-updated time —
with verified sources and AI estimates clearly distinguished. For India,
**English, Hindi, and Hinglish** recommendations are supported. Filters cover
country, language, niche, platform, time period, and emerging vs. established.

### 4. AI Content Calendar
Recommends what to post, which clip to publish, which platform, the best date
and time, a suggested caption, and hashtags. Supports daily/weekly views,
manual posts, marking posts published, and tracking performance.

### 5. Smart Posting-Time Predictor
Recommends posting day and time for Instagram Reels, YouTube Shorts, TikTok,
Facebook Reels, and LinkedIn — with alternatives, confidence, and an
explanation. Personalized from your historical data when available; otherwise
clearly labeled **general starting hypotheses** to test. Updates automatically
as new data arrives.

### 6. Competitor & Niche Intelligence
Analyzes **publicly accessible** signals from creator/channel URLs: content
themes, titles, publishing frequency, public engagement, recurring formats,
common hooks, and attention-receiving topics — then recommends content
opportunities you haven't explored. Never claims access to private analytics.

### 7. Dashboard
Overview · My Projects · Generated Clips · Viral Score Analytics · Discover
Trends · Topic Ideas · Smart Posting Calendar · Performance Analytics ·
Competitor Intelligence · Settings.

### 8. Design
Premium dark, data-driven interface with interactive score visualizations,
trend momentum graphs, performance comparison charts, posting-time heatmaps,
weekly calendars, topic recommendation cards, and prediction-accuracy graphs.
An ambient animated aurora and subtle grain overlay give it a polished,
tactile finish.

### 9. Viral-First Generation & Export
- Every clip is generated from a **viral-first engineered baseline** — the
  generator selects the strongest moments, hooks and lengths so each clip is
  built for high potential. This is a transparent, deliberate design choice,
  not a guarantee of performance.
- Each clip carries actionable **growth assets**: a one-line **Viral Angle**
  (the strategic reason it should travel), a **Suggested Caption**, and
  **Hashtags** — so you know exactly how to publish it for the best shot.
- **Export** the clip plan as **JSON** (full structured data), **CSV**
  (spreadsheet-ready), or a **Markdown brief** (human-readable, shareable) —
  closing workflow step 12.

## End-to-End Workflow

1. Upload a video or submit a supported video URL.
2. AI analyzes the video.
3. AI detects potentially viral moments.
4. AI generates multiple clips.
5. AI adds multilingual subtitles.
6. AI reframes clips for selected platforms.
7. AI predicts the viral potential of each clip.
8. AI explains the score and suggests improvements.
9. AI recommends trending topics for future content.
10. AI generates content ideas and opening hooks.
11. AI recommends the best posting schedule.
12. User exports the clips.
13. Performance data feeds back into the prediction engine.

## Tech Stack

- **Vite + React 18 + TypeScript**
- **Tailwind CSS** (custom premium dark design system)
- **Recharts** for data visualizations
- **Framer Motion** for subtle animations
- **lucide-react** for icons
- Free / open-source infrastructure. All state persists locally in the browser.

## Getting Started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

## Architecture

```
src/
  engine/
    virality.ts      # Virality Prediction Engine (heuristic, calibration-gated)
    topics.ts        # Topic Discovery Engine + trend data + Hinglish/Hindi hooks
    posting.ts       # Smart Posting-Time Predictor
    learning.ts      # Historical performance learning & personalization
    competitor.ts    # Competitor & Niche Intelligence
    clipForge.ts     # End-to-end clip generation pipeline
    seed.ts          # Initial demo state
  store.tsx          # Central state store (localStorage-persisted)
  components/        # UI primitives, charts, shell, clip cards
  pages/             # The 10 dashboard sections
  types.ts           # Shared domain types
```

The prediction engine is deterministic and transparent: the same clip
attributes always yield the same score, so predictions can be compared against
actual results and the model validated over time.
