import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import ProgressBar from "../../components/common/ProgressBar";
import CategoryCard from "../../components/dashboard/CategoryCard";
import RadarChart from "../../components/dashboard/RadarChart";
import ScoreRing from "../../components/dashboard/ScoreRing";
import { usePenalty } from "../../hooks/usePenalty";
import { useScore } from "../../hooks/useScore";
import { useStreak } from "../../hooks/useStreak";
import { CATEGORIES } from "../../types";
import { calcPenalty } from "../../utils/penaltyCalculator";
import { useMissionStore } from "../../stores/missionStore";

export default function DashboardScreen() {
  const router = useRouter();
  const { scores, total, level, title, weeklyDelta } = useScore();
  const { streakDays } = useStreak();
  const { penaltyMissions, penaltySum } = usePenalty();
  const missions = useMissionStore((s) => s.missions);

  if (!scores) return null;

  // カテゴリ別の発生中ペナルティ
  const penaltyByCategory = Object.fromEntries(
    CATEGORIES.map((c) => [
      c,
      missions
        .filter((m) => m.category === c)
        .reduce((s, m) => s + calcPenalty(m), 0),
    ]),
  );

  // 次レベルまでの進捗（100pt刻み）
  const levelProgress = level >= 10 ? 1 : (total % 100) / 100;

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* 総合スコアリング */}
      <View className="m-4 items-center rounded-2xl bg-white p-6 shadow-sm">
        <ScoreRing total={total} title={title} />

        <View className="mt-4 w-full">
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-400">Lv.{level}</Text>
            <Text className="text-xs text-gray-400">
              {level >= 10 ? "MAX" : `次のレベルまで ${100 - (total % 100)}pt`}
            </Text>
          </View>
          <View className="mt-1">
            <ProgressBar ratio={levelProgress} color="#8b5cf6" height={6} />
          </View>
        </View>

        <View className="mt-4 flex-row gap-8">
          <View className="items-center">
            <Text className="text-xs text-gray-400">ストリーク</Text>
            <Text className="text-xl font-bold text-orange-500">
              🔥 {streakDays}日
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-gray-400">前週比</Text>
            <Text
              className={`text-xl font-bold ${
                weeklyDelta >= 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {weeklyDelta >= 0 ? "+" : ""}
              {weeklyDelta}pt
            </Text>
          </View>
        </View>
      </View>

      {/* ペナルティ警告 */}
      {penaltySum > 0 && (
        <Pressable
          onPress={() => router.push("/(tabs)/missions")}
          className="mx-4 mb-4 rounded-2xl bg-red-50 p-4"
        >
          <View className="flex-row items-center">
            <Ionicons name="warning" size={20} color="#ef4444" />
            <Text className="ml-2 font-bold text-red-600">
              放置ペナルティ発生中: -{penaltySum}pt
            </Text>
          </View>
          <Text className="mt-1 text-sm text-red-500" numberOfLines={2}>
            {penaltyMissions.map((p) => p.mission.title).join("・")}
          </Text>
        </Pressable>
      )}

      {/* レーダーチャート */}
      <View className="mx-4 mb-4 items-center rounded-2xl bg-white p-4 shadow-sm">
        <Text className="self-start font-bold text-gray-800">スコアバランス</Text>
        <RadarChart scores={scores} />
      </View>

      {/* カテゴリ別カード */}
      <View className="mx-4 mb-8">
        <Text className="mb-2 font-bold text-gray-800">カテゴリ別スコア</Text>
        {CATEGORIES.map((c) => (
          <CategoryCard
            key={c}
            category={c}
            score={scores[c]}
            penalty={penaltyByCategory[c]}
          />
        ))}
      </View>
    </ScrollView>
  );
}
