import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../../components/common/Button";
import RadarChart from "../../components/dashboard/RadarChart";
import { seedDefaultMissions } from "../../services/missionService";
import { saveOnboardingScores } from "../../services/scoreService";
import { useMissionStore } from "../../stores/missionStore";
import { useOnboardingStore } from "../../stores/onboardingStore";
import { useScoreStore } from "../../stores/scoreStore";
import { useUserStore } from "../../stores/userStore";
import { CATEGORIES, CATEGORY_LABELS } from "../../types";
import {
  calcInitialScore,
  calcTotalScore,
  levelForScore,
  scoreColor,
  titleForScore,
  weakestCategory,
} from "../../utils/scoreCalculator";

export default function OnboardingResult() {
  const router = useRouter();
  const answers = useOnboardingStore((s) => s.answers);
  const session = useUserStore((s) => s.session);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scores = useMemo(() => calcInitialScore(answers), [answers]);
  const total = calcTotalScore(scores, 0);
  const weakest = weakestCategory(scores);

  const finish = async () => {
    const userId = session?.user.id;
    if (!userId || saving) return;
    setSaving(true);
    setError(null);
    try {
      await saveOnboardingScores(userId, scores);
      await seedDefaultMissions(userId);
      await Promise.all([
        useScoreStore.getState().fetch(userId),
        useMissionStore.getState().fetch(userId),
        useUserStore.getState().refreshProfile(),
      ]);
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存に失敗しました");
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="items-center px-6 py-8">
        <Text className="text-sm text-gray-500">あなたの診断結果</Text>
        <Text className="mt-2 text-5xl font-bold text-blue-600">
          {total}
          <Text className="text-xl text-gray-400"> / 1000</Text>
        </Text>
        <Text className="mt-2 text-xl font-bold text-gray-900">
          Lv.{levelForScore(total)} 「{titleForScore(total)}」
        </Text>

        <View className="mt-4">
          <RadarChart scores={scores} />
        </View>

        <View className="w-full mt-2">
          {CATEGORIES.map((c) => (
            <View
              key={c}
              className="flex-row items-center justify-between border-b border-gray-100 py-2"
            >
              <Text className="text-gray-700">{CATEGORY_LABELS[c]}</Text>
              <Text className="font-bold" style={{ color: scoreColor(scores[c]) }}>
                {scores[c]}点
              </Text>
            </View>
          ))}
        </View>

        <View className="mt-4 w-full rounded-xl bg-red-50 p-4">
          <Text className="font-bold text-red-600">
            最優先弱点: {CATEGORY_LABELS[weakest]}
          </Text>
          <Text className="mt-1 text-sm text-red-500">
            ここを集中的に鍛えましょう。放置ペナルティ付きミッションを付与します
          </Text>
        </View>

        {error && <Text className="mt-3 text-sm text-red-500">{error}</Text>}

        <View className="mt-6 w-full">
          <Button label="男磨きを始める" onPress={finish} loading={saving} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
