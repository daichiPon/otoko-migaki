import { MISSION_MASTERS } from "../constants/missions";
import { Mission } from "../types";
import { todayStr, yesterdayStr } from "../utils/dateUtils";
import { supabase } from "./supabase";

export async function fetchMissions(userId: string): Promise<Mission[]> {
  const { data, error } = await supabase
    .from("missions")
    .select("*")
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as Mission[];
}

// 診断完了時にデフォルトミッションを付与（既存ならスキップ）
export async function seedDefaultMissions(userId: string): Promise<void> {
  const { count, error: countError } = await supabase
    .from("missions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (countError) throw countError;
  if ((count ?? 0) > 0) return;

  const now = new Date().toISOString();
  const { error } = await supabase.from("missions").insert(
    MISSION_MASTERS.map((m) => ({
      user_id: userId,
      slug: m.slug,
      title: m.title,
      description: m.description ?? null,
      category: m.category,
      freq_days: m.freq_days,
      penalty_pts: m.penalty_pts,
      reward_pts: m.reward_pts,
      last_done_at: now,
    })),
  );
  if (error) throw error;
}

// 完了フロー: mission_logs記録 → last_done_at更新（スコア反映は呼び出し側でscoreServiceへ）
export async function recordCompletion(
  userId: string,
  mission: Mission,
): Promise<void> {
  const now = new Date().toISOString();
  const { error: logError } = await supabase.from("mission_logs").insert({
    user_id: userId,
    mission_id: mission.id,
    pts_earned: mission.reward_pts,
  });
  if (logError) throw logError;

  const { error } = await supabase
    .from("missions")
    .update({ last_done_at: now })
    .eq("id", mission.id);
  if (error) throw error;
}

// ストリーク更新: 当日初回完了時のみ加算。新しいstreak_daysを返す
export async function updateStreak(
  userId: string,
  currentStreak: number,
  lastActive: string | null,
): Promise<number> {
  const today = todayStr();
  const lastDate = lastActive?.slice(0, 10) ?? null;
  if (lastDate === today) return currentStreak;

  const streak = lastDate === yesterdayStr() ? currentStreak + 1 : 1;
  const { error } = await supabase
    .from("users")
    .update({ streak_days: streak, last_active: new Date().toISOString() })
    .eq("id", userId);
  if (error) throw error;
  return streak;
}

// 実績バッジ判定。新規獲得したbadge_idの配列を返す
export async function checkAchievements(
  userId: string,
  ctx: {
    mission: Mission;
    streak: number;
    appearanceScore: number;
    level: number;
  },
): Promise<string[]> {
  const candidates: string[] = [];

  const { count: logCount } = await supabase
    .from("mission_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if ((logCount ?? 0) >= 1) candidates.push("first_mission");

  if (ctx.streak >= 3) candidates.push("streak_3");
  if (ctx.streak >= 7) candidates.push("streak_7");
  if (ctx.streak >= 30) candidates.push("streak_30");
  if (ctx.appearanceScore > 50) candidates.push("appearance_50");
  if (ctx.mission.slug === "haircut") candidates.push("first_haircut");
  if (ctx.level >= 5) candidates.push("level_5");

  if (ctx.mission.category === "communication") {
    const { data: commMissions } = await supabase
      .from("missions")
      .select("id")
      .eq("user_id", userId)
      .eq("category", "communication");
    const ids = (commMissions ?? []).map((m) => m.id);
    if (ids.length > 0) {
      const { count } = await supabase
        .from("mission_logs")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .in("mission_id", ids);
      if ((count ?? 0) >= 10) candidates.push("social_butterfly");
    }
  }

  if (candidates.length === 0) return [];

  const { data: existing } = await supabase
    .from("achievements")
    .select("badge_id")
    .eq("user_id", userId);
  const owned = new Set((existing ?? []).map((a) => a.badge_id));
  const newBadges = candidates.filter((b) => !owned.has(b));

  if (newBadges.length > 0) {
    await supabase
      .from("achievements")
      .insert(newBadges.map((badge_id) => ({ user_id: userId, badge_id })));
  }
  return newBadges;
}

export async function fetchAchievements(userId: string) {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .eq("user_id", userId)
    .order("earned_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
