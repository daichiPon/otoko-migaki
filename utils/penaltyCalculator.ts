import { PENALTY_TIERS } from "../constants/penalties";
import { Mission, Urgency } from "../types";
import { daysSince } from "./dateUtils";

function ratio(m: Mission): number {
  return daysSince(m.last_done_at) / m.freq_days;
}

export function penaltyMultiplier(m: Mission): number {
  const r = ratio(m);
  return PENALTY_TIERS.find((t) => r <= t.maxRatio)!.multiplier;
}

// 現在発生中のペナルティpt（0なら未発動）
export function calcPenalty(m: Mission): number {
  return Math.round(m.penalty_pts * penaltyMultiplier(m));
}

// 緑=期限内 / 黄=超過×1.0 / 赤=1.5倍超過以上
export function missionUrgency(m: Mission): Urgency {
  const mult = penaltyMultiplier(m);
  if (mult === 0) return "green";
  if (mult === 1.0) return "yellow";
  return "red";
}

export function remainingDays(m: Mission): number {
  return m.freq_days - daysSince(m.last_done_at);
}

// 全ミッションの発生中ペナルティ合計
export function totalPenalty(missions: Mission[]): number {
  return missions
    .filter((m) => m.is_active)
    .reduce((s, m) => s + calcPenalty(m), 0);
}

export const URGENCY_COLORS: Record<Urgency, string> = {
  red: "#ef4444",
  yellow: "#f59e0b",
  green: "#10b981",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  red: "緊急",
  yellow: "もうすぐ",
  green: "余裕",
};
