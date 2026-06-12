import React from "react";
import { Pressable, Text, View } from "react-native";
import { CATEGORY_COLORS, CATEGORY_LABELS, Mission } from "../../types";
import { daysSince, isoDateOnly, todayStr } from "../../utils/dateUtils";
import {
  calcPenalty,
  missionUrgency,
  remainingDays,
  URGENCY_COLORS,
} from "../../utils/penaltyCalculator";
import Badge from "../common/Badge";
import ProgressBar from "../common/ProgressBar";
import PenaltyBadge from "./PenaltyBadge";
import UrgencyIndicator from "./UrgencyIndicator";

interface Props {
  mission: Mission;
  onComplete: (id: string) => void;
}

export default function MissionCard({ mission, onComplete }: Props) {
  const urgency = missionUrgency(mission);
  const penalty = calcPenalty(mission);
  const remaining = remainingDays(mission);
  const elapsed = daysSince(mission.last_done_at);
  // 放置日数プログレスバー: 期限到達で100%
  const elapsedRatio = Math.min(1, elapsed / mission.freq_days);
  // 1日1回まで。今日完了済みならボタン無効化
  const doneToday = isoDateOnly(mission.last_done_at) === todayStr();

  return (
    <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <View className="flex-row items-center gap-2">
            <UrgencyIndicator urgency={urgency} />
            <Badge
              label={CATEGORY_LABELS[mission.category]}
              color={CATEGORY_COLORS[mission.category]}
            />
          </View>
          <Text className="mt-1 font-bold text-gray-800">{mission.title}</Text>
          <View className="mt-2">
            <ProgressBar
              ratio={elapsedRatio}
              color={URGENCY_COLORS[urgency]}
              height={5}
            />
          </View>
          <View className="mt-1.5 flex-row items-center justify-between">
            <Text className="text-xs text-gray-500">
              {penalty > 0
                ? `${elapsed}日放置中`
                : `あと${remaining}日（超過で-${mission.penalty_pts}pt）`}
              {"  "}達成 +{mission.reward_pts}pt
            </Text>
            <PenaltyBadge penalty={penalty} />
          </View>
        </View>
        {doneToday ? (
          <View className="rounded-xl bg-green-100 px-4 py-2.5">
            <Text className="font-bold text-green-600">✓ 済み</Text>
          </View>
        ) : (
          <Pressable
            onPress={() => onComplete(mission.id)}
            className="rounded-xl bg-blue-600 px-4 py-2.5"
          >
            <Text className="font-bold text-white">完了</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
