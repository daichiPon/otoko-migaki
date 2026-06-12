// 5カテゴリ: 外見・コミュ力・内面・生活力・将来性（DBカラム名は inner_self / career）
export type Category =
  | "appearance"
  | "communication"
  | "inner"
  | "lifestyle"
  | "career";

export const CATEGORIES: Category[] = [
  "appearance",
  "communication",
  "inner",
  "lifestyle",
  "career",
];

export const CATEGORY_LABELS: Record<Category, string> = {
  appearance: "外見",
  communication: "コミュ力",
  inner: "内面・教養",
  lifestyle: "生活力",
  career: "将来性",
};

export const CATEGORY_COLORS: Record<Category, string> = {
  appearance: "#f59e0b",
  communication: "#3b82f6",
  inner: "#8b5cf6",
  lifestyle: "#10b981",
  career: "#ef4444",
};

export type CategoryScores = Record<Category, number>;

export interface ScoreHistoryEntry {
  id: string;
  score: number;
  category: Category | null;
  reason: "mission_complete" | "penalty" | "onboarding";
  delta: number;
  recorded_at: string;
}

export interface DiagnosisAnswers {
  experience: number; // step1: モテ経験レベル(0-100)
  appearanceChecks: number[]; // step2: 選択した項目のindex
  communication: number; // step3
  innerChecks: number[]; // step4: 選択した項目のindex
  lifestyleSliders: number[]; // step5: スライダー×3
  career: number; // step6
  goals: string[]; // step7
}
