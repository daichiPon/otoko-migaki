import { useEffect, useMemo, useState } from "react";
import { useMissionStore } from "../stores/missionStore";
import { calcPenalty, missionUrgency } from "../utils/penaltyCalculator";

// ペナルティ発生中ミッションと合計。1時間ごとに再計算（ARCHITECTURE.md §6.3）
export function usePenalty() {
  const missions = useMissionStore((s) => s.missions);
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 3600000);
    return () => clearInterval(timer);
  }, []);

  return useMemo(() => {
    const active = missions
      .filter((m) => missionUrgency(m) !== "green")
      .map((m) => ({ mission: m, penalty: calcPenalty(m) }));
    return {
      penaltyMissions: active,
      penaltySum: active.reduce((s, p) => s + p.penalty, 0),
    };
  }, [missions]);
}
