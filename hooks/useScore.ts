import { useMissionStore } from "../stores/missionStore";
import { useScoreStore } from "../stores/scoreStore";
import { totalPenalty } from "../utils/penaltyCalculator";
import {
  calcTotalScore,
  levelForScore,
  titleForScore,
} from "../utils/scoreCalculator";

// スコア関連の派生値をまとめて返す
export function useScore() {
  const { scores, scoresLoaded, weeklyDelta } = useScoreStore();
  const missions = useMissionStore((s) => s.missions);

  const penaltySum = totalPenalty(missions);
  const total = scores ? calcTotalScore(scores, penaltySum) : 0;

  return {
    scores,
    scoresLoaded,
    weeklyDelta,
    penaltySum,
    total,
    level: levelForScore(total),
    title: titleForScore(total),
  };
}
