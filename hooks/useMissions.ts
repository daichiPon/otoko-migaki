import { useMemo } from "react";
import { useMissionStore } from "../stores/missionStore";
import { Mission, Urgency } from "../types";
import { missionUrgency } from "../utils/penaltyCalculator";

export function useMissions() {
  const { missions, loaded, complete, newBadges, clearNewBadges } =
    useMissionStore();

  const byUrgency = useMemo(() => {
    const groups: Record<Urgency, Mission[]> = { red: [], yellow: [], green: [] };
    for (const m of missions) groups[missionUrgency(m)].push(m);
    return groups;
  }, [missions]);

  return { missions, loaded, complete, byUrgency, newBadges, clearNewBadges };
}
