// 実績バッジ（ARCHITECTURE.md §6.5）
export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const BADGES: BadgeDef[] = [
  { id: "first_mission", name: "第一歩", description: "初ミッション完了", icon: "👣" },
  { id: "streak_3", name: "3日連続", description: "3日連続達成", icon: "🔥" },
  { id: "streak_7", name: "一週間の男", description: "7日連続達成", icon: "📅" },
  { id: "streak_30", name: "鉄の意志", description: "30日連続達成", icon: "🛡️" },
  { id: "appearance_50", name: "外見覚醒", description: "外見スコア50超", icon: "✨" },
  { id: "first_haircut", name: "散髪デビュー", description: "散髪ミッション初完了", icon: "💈" },
  { id: "social_butterfly", name: "社交の芽", description: "コミュ力ミッション10回完了", icon: "🦋" },
  { id: "level_5", name: "垢抜けた男", description: "レベル5到達", icon: "🌟" },
];
