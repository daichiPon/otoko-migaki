import { MissionMaster } from "../types";

// ミッションマスターデータ（ARCHITECTURE.md §5）。freq_days=1 は「毎日」
export const MISSION_MASTERS: MissionMaster[] = [
  { slug: "eyebrow", title: "眉毛を整える", category: "appearance", freq_days: 14, penalty_pts: 12, reward_pts: 8 },
  { slug: "haircut", title: "散髪に行く", category: "appearance", freq_days: 30, penalty_pts: 20, reward_pts: 15 },
  { slug: "skincare", title: "スキンケア", category: "appearance", freq_days: 1, penalty_pts: 6, reward_pts: 4 },
  { slug: "shoes", title: "靴を磨く", category: "appearance", freq_days: 7, penalty_pts: 8, reward_pts: 6 },
  { slug: "outfit", title: "服のコーデ記録", category: "appearance", freq_days: 1, penalty_pts: 5, reward_pts: 5 },
  { slug: "workout", title: "筋トレ・運動", category: "appearance", freq_days: 2, penalty_pts: 15, reward_pts: 12 },
  { slug: "contact-friend", title: "友人に連絡する", category: "communication", freq_days: 3, penalty_pts: 10, reward_pts: 8 },
  { slug: "talk-stranger", title: "初対面の人と話す", category: "communication", freq_days: 7, penalty_pts: 8, reward_pts: 15 },
  { slug: "reading", title: "本を読む（30分）", category: "inner", freq_days: 1, penalty_pts: 8, reward_pts: 6 },
  { slug: "cooking", title: "料理を作る", category: "lifestyle", freq_days: 2, penalty_pts: 12, reward_pts: 10 },
  { slug: "cleaning", title: "部屋を片付ける", category: "lifestyle", freq_days: 3, penalty_pts: 10, reward_pts: 7 },
  { slug: "budget", title: "家計簿を記録", category: "career", freq_days: 1, penalty_pts: 7, reward_pts: 5 },
];
