import { Category } from "./score";

export type Urgency = "red" | "yellow" | "green";

export interface Mission {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: Category;
  freq_days: number; // 許容放置日数
  penalty_pts: number; // 基本ペナルティ（正の値で保持、減算時に使用）
  reward_pts: number;
  last_done_at: string | null;
  is_active: boolean;
}

// ミッションマスター（ユーザー登録時に複製してDBへ）
export interface MissionMaster {
  slug: string;
  title: string;
  description?: string;
  category: Category;
  freq_days: number;
  penalty_pts: number;
  reward_pts: number;
}

// 週間プラン（AI機能は後フェーズ。当面ローカル生成）
export interface PlanMission {
  id: string;
  title: string;
  category: Category;
  done: boolean;
}

export interface PlanDay {
  day: number;
  theme: string;
  missions: PlanMission[];
}

export interface WeeklyPlan {
  generatedAt: string;
  source: "ai" | "local";
  days: PlanDay[];
}
