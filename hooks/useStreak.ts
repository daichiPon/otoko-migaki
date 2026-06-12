import { useUserStore } from "../stores/userStore";
import { todayStr } from "../utils/dateUtils";

export function useStreak() {
  const profile = useUserStore((s) => s.profile);
  const streakDays = profile?.streak_days ?? 0;
  const activeToday = profile?.last_active?.slice(0, 10) === todayStr();
  return { streakDays, activeToday };
}
