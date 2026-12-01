import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { StoreProvider } from "@/store";
import { Sidebar, type PageId } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { Overview } from "@/pages/Overview";
import { Projects } from "@/pages/Projects";
import { Clips } from "@/pages/Clips";
import { ViralScoreAnalytics } from "@/pages/ViralScoreAnalytics";
import { DiscoverTrends } from "@/pages/DiscoverTrends";
import { TopicIdeas } from "@/pages/TopicIdeas";
import { SmartPostingCalendar } from "@/pages/SmartPostingCalendar";
import { PerformanceAnalytics } from "@/pages/PerformanceAnalytics";
import { CompetitorIntelligence } from "@/pages/CompetitorIntelligence";
import { Settings } from "@/pages/Settings";

const META: Record<PageId, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Your clipping studio and viral growth engine at a glance",
  },
  projects: {
    title: "My Projects",
    subtitle: "Upload sources and generate AI-optimized clips",
  },
  clips: {
    title: "Generated Clips",
    subtitle: "Every clip, scored and ready to optimize",
  },
  viral: {
    title: "Viral Score Analytics",
    subtitle: "Distribution, factor strengths and prediction engine status",
  },
  trends: {
    title: "Discover Trends",
    subtitle: "Find topics worth making content about",
  },
  topics: {
    title: "Topic Ideas",
    subtitle: "Ready-to-make content briefs with hooks and talking points",
  },
  calendar: {
    title: "Smart Posting Calendar",
    subtitle: "Recommended times and your content schedule",
  },
  performance: {
    title: "Performance Analytics",
    subtitle: "Track results and feed the learning loop",
  },
  competitor: {
    title: "Competitor Intelligence",
    subtitle: "Public signals and content opportunities",
  },
  settings: {
    title: "Settings",
    subtitle: "Profile, connections and transparency",
  },
};

function Shell() {
  const [page, setPage] = useState<PageId>("overview");
  const meta = META[page];

  return (
    <div className="grain flex h-screen w-screen overflow-hidden bg-ink-950">
      <div className="aurora absolute inset-0 bg-radial-brand opacity-50" />
      <Sidebar current={page} onNavigate={setPage} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Topbar title={meta.title} subtitle={meta.subtitle} />
        <main className="scroll-area flex-1 overflow-y-auto p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {page === "overview" && <Overview onNavigate={(p) => setPage(p as PageId)} />}
              {page === "projects" && <Projects onNavigate={(p) => setPage(p as PageId)} />}
              {page === "clips" && <Clips />}
              {page === "viral" && <ViralScoreAnalytics />}
              {page === "trends" && <DiscoverTrends onNavigate={(p) => setPage(p as PageId)} />}
              {page === "topics" && <TopicIdeas onNavigate={(p) => setPage(p as PageId)} />}
              {page === "calendar" && <SmartPostingCalendar />}
              {page === "performance" && <PerformanceAnalytics />}
              {page === "competitor" && <CompetitorIntelligence />}
              {page === "settings" && <Settings />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
