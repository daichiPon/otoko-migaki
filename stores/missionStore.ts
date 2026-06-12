import { Alert } from "react-native";
import { create } from "zustand";
import {
  checkAchievements,
  fetchMissions,
  recordCompletion,
  updateStreak,
} from "../services/missionService";
import { rescheduleAll } from "../services/notificationService";
import { applyMissionReward } from "../services/scoreService";
import { Mission } from "../types";
import { todayStr } from "../utils/dateUtils";
import { levelForScore, calcTotalScore } from "../utils/scoreCalculator";
import { totalPenalty } from "../utils/penaltyCalculator";
import { useScoreStore } from "./scoreStore";
import { useUserStore } from "./userStore";

interface MissionStore {
  missions: Mission[];
  loaded: boolean;
  newBadges: string[]; // 直近獲得バッジ（UI表示用）
  fetch: (userId: string) => Promise<void>;
  complete: (missionId: string) => Promise<void>;
  clearNewBadges: () => void;
  reset: () => void;
}

export const useMissionStore = create<MissionStore>((set, get) => ({
  missions: [],
  loaded: false,
  newBadges: [],

  fetch: async (userId) => {
    const missions = await fetchMissions(userId);
    set({ missions, loaded: true });
    rescheduleAll(missions).catch(() => {});
  },

  // 完了フロー（ARCHITECTURE.md §6.3）:
  // logs記録 → last_done_at更新 → スコア再計算 → score_history → ストリーク → 実績判定
  complete: async (missionId) => {
    const userId = useUserStore.getState().session?.user.id;
    const mission = get().missions.find((m) => m.id === missionId);
    const scores = useScoreStore.getState().scores;
    if (!userId || !mission || !scores) return;
    // 同日重複完了の防止（UIの「✓済み」と二重ガード）
    if (mission.last_done_at?.slice(0, 10) === todayStr()) return;

    try {
      await recordCompletion(userId, mission);
    } catch (e) {
      Alert.alert(
        "完了の記録に失敗しました",
        e instanceof Error ? e.message : "通信状態を確認してください",
      );
      return;
    }

    const missions = get().missions.map((m) =>
      m.id === missionId
        ? { ...m, last_done_at: new Date().toISOString() }
        : m,
    );
    set({ missions });

    const penaltySum = totalPenalty(missions);
    const newScores = await applyMissionReward(
      userId,
      mission.category,
      mission.reward_pts,
      scores,
      penaltySum,
    );
    useScoreStore.getState().setScores(newScores);

    const profile = useUserStore.getState().profile;
    const streak = await updateStreak(
      userId,
      profile?.streak_days ?? 0,
      profile?.last_active ?? null,
    );

    const total = calcTotalScore(newScores, penaltySum);
    const badges = await checkAchievements(userId, {
      mission,
      streak,
      appearanceScore: newScores.appearance,
      level: levelForScore(total),
    }).catch(() => []);
    if (badges.length > 0) set({ newBadges: badges });

    await useUserStore.getState().refreshProfile();
    rescheduleAll(missions).catch(() => {});
  },

  clearNewBadges: () => set({ newBadges: [] }),
  reset: () => set({ missions: [], loaded: false, newBadges: [] }),
}));
