import { create } from "zustand";
import { fetchScores, fetchWeeklyDelta } from "../services/scoreService";
import { supabase } from "../services/supabase";
import { CategoryScores } from "../types";

interface ScoreStore {
  scores: CategoryScores | null; // null = 未診断
  scoresLoaded: boolean;
  weeklyDelta: number;
  fetch: (userId: string) => Promise<void>;
  setScores: (scores: CategoryScores) => void;
  subscribeRealtime: (userId: string) => () => void;
  reset: () => void;
}

export const useScoreStore = create<ScoreStore>((set) => ({
  scores: null,
  scoresLoaded: false,
  weeklyDelta: 0,

  fetch: async (userId) => {
    const [scores, weeklyDelta] = await Promise.all([
      fetchScores(userId),
      fetchWeeklyDelta(userId).catch(() => 0),
    ]);
    set({ scores, weeklyDelta, scoresLoaded: true });
  },

  setScores: (scores) => set({ scores }),

  // Supabase Realtime でスコア変動を即時反映
  subscribeRealtime: (userId) => {
    const channel = supabase
      .channel(`scores-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "category_scores",
          filter: `user_id=eq.${userId}`,
        },
        async () => {
          const scores = await fetchScores(userId).catch(() => null);
          if (scores) set({ scores });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  },

  reset: () => set({ scores: null, scoresLoaded: false, weeklyDelta: 0 }),
}));
