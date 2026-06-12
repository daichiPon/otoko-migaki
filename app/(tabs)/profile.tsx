import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import ProgressBar from "../../components/common/ProgressBar";
import { BADGES } from "../../constants/badges";
import { useScore } from "../../hooks/useScore";
import { useStreak } from "../../hooks/useStreak";
import { fetchAchievements } from "../../services/missionService";
import { useUserStore } from "../../stores/userStore";
import { Achievement } from "../../types";

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, session, signOut } = useUserStore();
  const { total, level, title } = useScore();
  const { streakDays } = useStreak();
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) return;
    fetchAchievements(userId)
      .then(setAchievements)
      .catch(() => {});
  }, [session]);

  const owned = new Set(achievements.map((a) => a.badge_id));

  const confirmSignOut = () => {
    Alert.alert("ログアウト", "ログアウトしますか？", [
      { text: "キャンセル", style: "cancel" },
      { text: "ログアウト", style: "destructive", onPress: () => signOut() },
    ]);
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 pt-4">
      {/* プロフィールカード */}
      <View className="items-center rounded-2xl bg-white p-6 shadow-sm">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-blue-100">
          <Text className="text-3xl">💪</Text>
        </View>
        <Text className="mt-3 text-xl font-bold text-gray-900">
          {profile?.name ?? "ユーザー"}
        </Text>
        <Text className="mt-1 text-gray-600">
          Lv.{level} 「{title}」
        </Text>

        <View className="mt-4 w-full">
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-400">総合 {total}pt</Text>
            <Text className="text-xs text-gray-400">
              {level >= 10 ? "MAX" : `次のLvまで ${100 - (total % 100)}pt`}
            </Text>
          </View>
          <View className="mt-1">
            <ProgressBar
              ratio={level >= 10 ? 1 : (total % 100) / 100}
              color="#8b5cf6"
              height={6}
            />
          </View>
        </View>

        <Text className="mt-3 text-orange-500">🔥 ストリーク {streakDays}日</Text>
      </View>

      {/* 実績バッジ */}
      <View className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <Text className="mb-3 font-bold text-gray-800">
          実績（{owned.size} / {BADGES.length}）
        </Text>
        <View className="flex-row flex-wrap">
          {BADGES.map((b) => {
            const has = owned.has(b.id);
            return (
              <View
                key={b.id}
                className={`mb-3 w-1/4 items-center ${has ? "" : "opacity-30"}`}
              >
                <Text className="text-3xl">{b.icon}</Text>
                <Text className="mt-1 text-center text-[10px] text-gray-600">
                  {b.name}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <Pressable
        onPress={() => router.push("/(onboarding)")}
        className="mt-4 items-center rounded-2xl bg-white py-4 shadow-sm"
      >
        <Text className="font-bold text-blue-600">診断をやり直す</Text>
      </Pressable>

      <Pressable
        onPress={confirmSignOut}
        className="mt-3 items-center rounded-2xl bg-white py-4 shadow-sm"
      >
        <Text className="font-bold text-red-500">ログアウト</Text>
      </Pressable>
      <View className="h-8" />
    </ScrollView>
  );
}
