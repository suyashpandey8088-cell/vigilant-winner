import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type {
  CalendarPost,
  Clip,
  Competitor,
  CreatorProfile,
  Niche,
  PerformanceRecord,
  Platform,
  Project,
  TrendTopic,
} from "@/types";
import { createSeedState } from "@/engine/seed";
import { generateClips, optimizeClip as optimizeClipEngine } from "@/engine/clipForge";
import { personalizeProfile } from "@/engine/learning";

const STORAGE_KEY = "clipforge-ai:v1";

interface State {
  profile: CreatorProfile;
  projects: Project[];
  clips: Clip[];
  performance: PerformanceRecord[];
  calendar: CalendarPost[];
  competitors: Competitor[];
}

type Action =
  | { type: "SET_PROFILE"; profile: CreatorProfile }
  | {
      type: "ADD_PROJECT";
      project: Project;
    }
  | { type: "GENERATE_CLIPS"; clips: Clip[]; projectId: string }
  | { type: "OPTIMIZE_CLIP"; clip: Clip }
  | { type: "DELETE_CLIP"; clipId: string }
  | { type: "SET_CLIP_STATUS"; clipId: string; status: Clip["status"] }
  | { type: "ADD_PERFORMANCE"; record: PerformanceRecord }
  | { type: "DELETE_PERFORMANCE"; id: string }
  | { type: "ADD_CALENDAR"; post: CalendarPost }
  | { type: "UPDATE_CALENDAR"; post: CalendarPost }
  | { type: "DELETE_CALENDAR"; id: string }
  | { type: "ADD_COMPETITOR"; competitor: Competitor }
  | { type: "DELETE_COMPETITOR"; id: string }
  | { type: "RESET"; state: State };

function recomputeDataVolume(state: State): State {
  return { ...state, profile: { ...state.profile, dataVolume: state.performance.length } };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_PROFILE":
      return { ...state, profile: action.profile };
    case "ADD_PROJECT": {
      return { ...state, projects: [action.project, ...state.projects] };
    }
    case "GENERATE_CLIPS": {
      const clips = [...action.clips, ...state.clips];
      const projects = state.projects.map((p) =>
        p.id === action.projectId
          ? { ...p, clips: [...p.clips, ...action.clips.map((c) => c.id)] }
          : p,
      );
      return { ...state, clips, projects };
    }
    case "OPTIMIZE_CLIP":
      return {
        ...state,
        clips: state.clips.map((c) => (c.id === action.clip.id ? action.clip : c)),
      };
    case "DELETE_CLIP": {
      const clips = state.clips.filter((c) => c.id !== action.clipId);
      const projects = state.projects.map((p) => ({
        ...p,
        clips: p.clips.filter((id) => id !== action.clipId),
      }));
      return { ...state, clips, projects };
    }
    case "SET_CLIP_STATUS":
      return {
        ...state,
        clips: state.clips.map((c) =>
          c.id === action.clipId ? { ...c, status: action.status } : c,
        ),
      };
    case "ADD_PERFORMANCE": {
      const performance = [action.record, ...state.performance];
      return recomputeDataVolume({ ...state, performance });
    }
    case "DELETE_PERFORMANCE":
      return recomputeDataVolume({
        ...state,
        performance: state.performance.filter((r) => r.id !== action.id),
      });
    case "ADD_CALENDAR":
      return { ...state, calendar: [...state.calendar, action.post] };
    case "UPDATE_CALENDAR":
      return {
        ...state,
        calendar: state.calendar.map((p) => (p.id === action.post.id ? action.post : p)),
      };
    case "DELETE_CALENDAR":
      return { ...state, calendar: state.calendar.filter((p) => p.id !== action.id) };
    case "ADD_COMPETITOR":
      return { ...state, competitors: [action.competitor, ...state.competitors] };
    case "DELETE_COMPETITOR":
      return {
        ...state,
        competitors: state.competitors.filter((c) => c.id !== action.id),
      };
    case "RESET":
      return action.state;
    default:
      return state;
  }
}

function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (parsed && parsed.profile && parsed.clips) return parsed;
    }
  } catch {
    /* ignore corrupt storage */
  }
  return createSeedState();
}

interface StoreValue {
  state: State;
  setProfile: (p: CreatorProfile) => void;
  addProject: (
    name: string,
    niche: Niche,
    source: "upload" | "url",
    sourceLabel: string,
    durationSec: number,
  ) => Project;
  generateForProject: (
    projectId: string,
    topic: TrendTopic,
    platform: Platform,
    count: number,
  ) => Clip[];
  optimizeClip: (clipId: string) => void;
  deleteClip: (clipId: string) => void;
  setClipStatus: (clipId: string, status: Clip["status"]) => void;
  addPerformance: (r: Omit<PerformanceRecord, "id">) => void;
  deletePerformance: (id: string) => void;
  addCalendar: (p: CalendarPost) => void;
  updateCalendar: (p: CalendarPost) => void;
  deleteCalendar: (id: string) => void;
  addCompetitor: (c: Competitor) => void;
  deleteCompetitor: (id: string) => void;
  resetData: () => void;
  refreshPersonalization: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be full or unavailable */
    }
  }, [state]);

  const value = useMemo<StoreValue>(() => {
    const generateForProject: StoreValue["generateForProject"] = (
      projectId,
      topic,
      platform,
      count,
    ) => {
      const clips = generateClips({
        projectId,
        niche: state.profile.niche,
        topic,
        profile: state.profile,
        count,
        platform,
      });
      dispatch({ type: "GENERATE_CLIPS", clips, projectId });
      return clips;
    };

    const optimizeClip: StoreValue["optimizeClip"] = (clipId) => {
      const clip = state.clips.find((c) => c.id === clipId);
      if (!clip) return;
      const optimized = optimizeClipEngine(clip, state.profile);
      dispatch({ type: "OPTIMIZE_CLIP", clip: optimized });
    };

    const addProject: StoreValue["addProject"] = (
      name,
      niche,
      source,
      sourceLabel,
      durationSec,
    ) => {
      const project: Project = {
        id: `proj-${Math.random().toString(36).slice(2, 9)}`,
        name,
        niche,
        source,
        sourceLabel,
        durationSec,
        clips: [],
        createdAt: Date.now(),
      };
      dispatch({ type: "ADD_PROJECT", project });
      return project;
    };

    const addPerformance: StoreValue["addPerformance"] = (r) => {
      const record: PerformanceRecord = {
        ...r,
        id: `perf-${Math.random().toString(36).slice(2, 9)}`,
      };
      dispatch({ type: "ADD_PERFORMANCE", record });
    };

    const refreshPersonalization: StoreValue["refreshPersonalization"] = () => {
      const personalized = personalizeProfile(state.profile, state.performance);
      dispatch({ type: "SET_PROFILE", profile: personalized });
    };

    return {
      state,
      setProfile: (p) => dispatch({ type: "SET_PROFILE", profile: p }),
      addProject,
      generateForProject,
      optimizeClip,
      deleteClip: (id) => dispatch({ type: "DELETE_CLIP", clipId: id }),
      setClipStatus: (id, status) =>
        dispatch({ type: "SET_CLIP_STATUS", clipId: id, status }),
      addPerformance,
      deletePerformance: (id) => dispatch({ type: "DELETE_PERFORMANCE", id }),
      addCalendar: (p) => dispatch({ type: "ADD_CALENDAR", post: p }),
      updateCalendar: (p) => dispatch({ type: "UPDATE_CALENDAR", post: p }),
      deleteCalendar: (id) => dispatch({ type: "DELETE_CALENDAR", id }),
      addCompetitor: (c) => dispatch({ type: "ADD_COMPETITOR", competitor: c }),
      deleteCompetitor: (id) => dispatch({ type: "DELETE_COMPETITOR", id }),
      resetData: () => dispatch({ type: "RESET", state: createSeedState() }),
      refreshPersonalization,
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
