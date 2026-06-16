import { create } from "zustand";
import { getSkeletonForUrl } from "@/lib/skeletons";
import type { HistoryEntry, PageContext } from "@/types";

const MAX_HISTORY = 50;

interface BrowserState {
  history: HistoryEntry[];
  historyIndex: number;
  isLoading: boolean;
  currentUrl: string;
  currentHtml: string;
  pageContext: PageContext | null;
  navGeneration: number;

  tokenCount: number;
  latencyMs: number;
  activeModel: string;
  usedFastModel: boolean;

  navigate: (url: string, context: PageContext | null) => void;
  setLoading: (loading: boolean) => void;
  setCurrentHtml: (html: string) => void;
  pushHistory: (entry: HistoryEntry) => void;
  goBack: () => HistoryEntry | null;
  goForward: () => HistoryEntry | null;
  canGoBack: () => boolean;
  canGoForward: () => boolean;
  setStats: (tokenCount: number, latencyMs: number) => void;
  setGenerationMeta: (activeModel: string, usedFastModel: boolean) => void;
}

export const useBrowserStore = create<BrowserState>()((set, get) => ({
  history: [],
  historyIndex: -1,
  isLoading: false,
  currentUrl: "",
  currentHtml: "",
  pageContext: null,
  navGeneration: 0,
  tokenCount: 0,
  latencyMs: 0,
  activeModel: "",
  usedFastModel: false,

  navigate: (url, context) =>
    set((state) => ({
      currentUrl: url,
      pageContext: context,
      currentHtml: getSkeletonForUrl(url),
      isLoading: true,
      navGeneration: state.navGeneration + 1,
      usedFastModel: false,
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setCurrentHtml: (html) => set({ currentHtml: html }),

  pushHistory: (entry) => {
    const { history, historyIndex } = get();
    let newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(entry);
    let newIndex = newHistory.length - 1;

    if (newHistory.length > MAX_HISTORY) {
      const excess = newHistory.length - MAX_HISTORY;
      newHistory = newHistory.slice(excess);
      newIndex = newHistory.length - 1;
    }

    set({
      history: newHistory,
      historyIndex: newIndex,
    });
  },

  goBack: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return null;
    const newIndex = historyIndex - 1;
    const entry = history[newIndex];
    set({
      historyIndex: newIndex,
      currentUrl: entry.url,
      currentHtml: entry.html,
      isLoading: false,
    });
    return entry;
  },

  goForward: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return null;
    const newIndex = historyIndex + 1;
    const entry = history[newIndex];
    set({
      historyIndex: newIndex,
      currentUrl: entry.url,
      currentHtml: entry.html,
      isLoading: false,
    });
    return entry;
  },

  canGoBack: () => get().historyIndex > 0,
  canGoForward: () => get().historyIndex < get().history.length - 1,

  setStats: (tokenCount, latencyMs) => set({ tokenCount, latencyMs }),

  setGenerationMeta: (activeModel, usedFastModel) =>
    set({ activeModel, usedFastModel }),
}));
