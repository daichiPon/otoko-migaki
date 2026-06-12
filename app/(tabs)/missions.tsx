import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import MissionCard from "../../components/missions/MissionCard";
import { BADGES } from "../../constants/badges";
import { useMissions } from "../../hooks/useMissions";
import { CATEGORIES, CATEGORY_LABELS, Category, Urgency } from "../../types";

type UrgencyTab = "all" | Urgency;

const URGENCY_TABS: { key: UrgencyTab; label: string }[] = [
  { key: "all", label: "すべて" },
  { key: "red", label: "🔴 緊急" },
  { key: "yellow", label: "🟡 もうすぐ" },
  { key: "green", label: "🟢 余裕" },
];

export default function MissionsScreen() {
  const { missions, byUrgency, complete, newBadges, clearNewBadges } =
    useMissions();
  const [urgencyTab, setUrgencyTab] = useState<UrgencyTab>("all");
  const [filter, setFilter] = useState<Category | "all">("all");

  const list = (
    urgencyTab === "all"
      ? [...byUrgency.red, ...byUrgency.yellow, ...byUrgency.green]
      : byUrgency[urgencyTab]
  ).filter((m) => filter === "all" || m.category === filter);

  return (
    <View className="flex-1 bg-gray-50">
      {/* 新規バッジ獲得バナー */}
      {newBadges.length > 0 && (
        <Pressable
          onPress={clearNewBadges}
          className="mx-4 mt-3 rounded-2xl bg-yellow-50 p-3"
        >
          {newBadges.map((id) => {
            const badge = BADGES.find((b) => b.id === id);
            return (
              <Text key={id} className="font-bold text-yellow-700">
                {badge?.icon} 実績解除「{badge?.name}」
              </Text>
            );
          })}
          <Text className="mt-1 text-xs text-yellow-600">タップで閉じる</Text>
        </Pressable>
      )}

      {/* 緊急度タブ */}
      <View className="flex-row bg-white px-4 pt-2">
        {URGENCY_TABS.map((t) => (
          <Pressable
            key={t.key}
            onPress={() => setUrgencyTab(t.key)}
            className={`mr-2 px-3 py-2 ${
              urgencyTab === t.key ? "border-b-2 border-blue-600" : ""
            }`}
          >
            <Text
              className={
                urgencyTab === t.key ? "font-bold text-blue-600" : "text-gray-500"
              }
            >
              {t.label}
              {t.key !== "all" && ` (${byUrgency[t.key].length})`}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView className="flex-1 px-4 pt-4">
        {/* カテゴリフィルター */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-4"
        >
          {(["all", ...CATEGORIES] as (Category | "all")[]).map((c) => (
            <Pressable
              key={c}
              onPress={() => setFilter(c)}
              className={`mr-2 rounded-full px-4 py-2 ${
                filter === c ? "bg-blue-600" : "bg-white"
              }`}
            >
              <Text
                className={filter === c ? "font-bold text-white" : "text-gray-600"}
              >
                {c === "all" ? "全カテゴリ" : CATEGORY_LABELS[c]}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {list.length === 0 ? (
          <View className="items-center py-16">
            <Text className="text-4xl">🎉</Text>
            <Text className="mt-2 font-bold text-gray-700">
              該当するミッションはありません
            </Text>
          </View>
        ) : (
          list.map((m) => (
            <MissionCard key={m.id} mission={m} onComplete={complete} />
          ))
        )}
        <View className="h-8" />
      </ScrollView>

      {missions.length === 0 && (
        <View className="absolute inset-0 items-center justify-center">
          <Text className="text-gray-400">ミッションを読み込み中...</Text>
        </View>
      )}
    </View>
  );
}
