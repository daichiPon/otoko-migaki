import { create } from "zustand";
import { DiagnosisAnswers } from "../types";

// 診断ステップ間で回答を共有する一時ストア
interface OnboardingStore {
  answers: DiagnosisAnswers;
  setAnswer: <K extends keyof DiagnosisAnswers>(
    key: K,
    value: DiagnosisAnswers[K],
  ) => void;
  reset: () => void;
}

const INITIAL: DiagnosisAnswers = {
  experience: -1,
  appearanceChecks: [],
  communication: -1,
  innerChecks: [],
  lifestyleSliders: [50, 50, 50],
  career: -1,
  goals: [],
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  answers: INITIAL,
  setAnswer: (key, value) =>
    set((s) => ({ answers: { ...s.answers, [key]: value } })),
  reset: () => set({ answers: INITIAL }),
}));
