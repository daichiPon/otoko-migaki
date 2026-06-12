import { Category, CategoryScores } from "../types";
import { calcTotalScore, levelForScore } from "../utils/scoreCalculator";
import { supabase } from "./supabase";

// DBカラム名 <-> アプリ内Category のマッピング（inner/career はDBでは inner_self/career）
const COLUMN_MAP: Record<Category, string> = {
  appearance: "appearance",
  communication: "communication",
  inner: "inner_self",
  lifestyle: "lifestyle",
  career: "career",
};

function rowToScores(row: Record<string, unknown>): CategoryScores {
  return {
    appearance: Number(row.appearance ?? 0),
    communication: Number(row.communication ?? 0),
    inner: Number(row.inner_self ?? 0),
    lifestyle: Number(row.lifestyle ?? 0),
    career: Number(row.career ?? 0),
  };
}

// 未診断なら null
export async function fetchScores(
  userId: string,
): Promise<CategoryScores | null> {
  const { data, error } = await supabase
    .from("category_scores")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? rowToScores(data) : null;
}

// 診断完了: スコア保存 + users更新 + 履歴記録
export async function saveOnboardingScores(
  userId: string,
  scores: CategoryScores,
): Promise<void> {
  const { error } = await supabase.from("category_scores").upsert(
    {
      user_id: userId,
      appearance: scores.appearance,
      communication: scores.communication,
      inner_self: scores.inner,
      lifestyle: scores.lifestyle,
      career: scores.career,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw error;

  const total = calcTotalScore(scores, 0);
  await supabase
    .from("users")
    .update({ total_score: total, level: levelForScore(total) })
    .eq("id", userId);

  await supabase.from("score_history").insert({
    user_id: userId,
    score: total,
    category: null,
    reason: "onboarding",
    delta: total,
  });
}

// ミッション報酬をカテゴリスコアへ加算（上限100）し履歴記録。新スコアを返す
export async function applyMissionReward(
  userId: string,
  category: Category,
  rewardPts: number,
  currentScores: CategoryScores,
  penaltySum: number,
): Promise<CategoryScores> {
  const newScores = {
    ...currentScores,
    [category]: Math.min(100, currentScores[category] + rewardPts),
  };
  const column = COLUMN_MAP[category];

  const { error } = await supabase
    .from("category_scores")
    .update({ [column]: newScores[category], updated_at: new Date().toISOString() })
    .eq("user_id", userId);
  if (error) throw error;

  const total = calcTotalScore(newScores, penaltySum);
  await supabase
    .from("users")
    .update({ total_score: total, level: levelForScore(total) })
    .eq("id", userId);

  await supabase.from("score_history").insert({
    user_id: userId,
    score: total,
    category,
    reason: "mission_complete",
    delta: newScores[category] - currentScores[category],
  });

  return newScores;
}

// 前週比: 直近7日間の増減合計
export async function fetchWeeklyDelta(userId: string): Promise<number> {
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data, error } = await supabase
    .from("score_history")
    .select("delta")
    .eq("user_id", userId)
    .gte("recorded_at", since);
  if (error) throw error;
  return (data ?? []).reduce((s, r) => s + (r.delta ?? 0), 0);
}
