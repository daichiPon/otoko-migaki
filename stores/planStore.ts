import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { WeeklyPlan } from "../types";

// 週間プラン（AI機能は後フェーズ。当面ローカル生成をデバイスに永続化）
interface PlanStore {
  plan: WeeklyPlan | null;
  setPlan: (plan: WeeklyPlan) => void;
  toggleMission: (day: number, missionId: string) => void;
  reset: () => void;
}

export const usePlanStore = create<PlanStore>()(
  persist(
    (set) => ({
      plan: null,
      setPlan: (plan) => set({ plan }),
      toggleMission: (day, missionId) =>
        set((s) => {
          if (!s.plan) return s;
          return {
            plan: {
              ...s.plan,
              days: s.plan.days.map((d) =>
                d.day !== day
                  ? d
                  : {
                      ...d,
                      missions: d.missions.map((m) =>
                        m.id === missionId ? { ...m, done: !m.done } : m,
                      ),
                    },
              ),
            },
          };
        }),
      reset: () => set({ plan: null }),
    }),
    {
      name: "otoko-migaki/plan/v1",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
