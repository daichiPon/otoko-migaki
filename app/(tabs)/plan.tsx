import React, { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import { generateWeeklyPlan, planFocusLabel } from "../../services/claudeService";
import { usePlanStore } from "../../stores/planStore";
import { useScoreStore } from "../../stores/scoreStore";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "../../types";

export default function PlanScreen() {
  const scores = useScoreStore((s) => s.scores);
  const { plan, setPlan, toggleMission } = usePlanStore();
  const [freeText, setFreeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [openDay, setOpenDay] = useState<number | null>(1);

  const generate = async () => {
    if (!scores || loading) return;
    setLoading(true);
    try {
      setPlan(await generateWeeklyPlan(scores, freeText));
      setOpenDay(1);
    } finally {
      setLoading(false);
    }
  };

  const doneCount =
    plan?.days.reduce((s, d) => s + d.missions.filter((m) => m.done).length, 0) ?? 0;
  const totalCount = plan?.days.reduce((s, d) => s + d.missions.length, 0) ?? 0;

  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 pt-4">
      <View className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <Text className="font-bold text-gray-800">1週間の改善プラン</Text>
        <Text className="mt-1 text-xs text-gray-500">
          弱点カテゴリ「{scores ? planFocusLabel(scores) : "-"}
          」を重点的に鍛えるプランを生成します
        </Text>
        <TextInput
          value={freeText}
          onChangeText={setFreeText}
          multiline
          placeholder="状況メモ（任意）: 例「眉毛を整えたことがない」「異性に緊張する」"
          className="mt-3 min-h-[70px] rounded-xl border border-gray-200 p-3 text-gray-800"
          textAlignVertical="top"
        />
        <View className="mt-3">
          <Button
            label={plan ? "プランを再生成する" : "1週間プランを生成する"}
            onPress={generate}
            loading={loading}
          />
        </View>
        <Text className="mt-2 text-xs text-gray-400">
          ※ AIコーチによるパーソナライズ生成は後フェーズで対応予定。現在はテンプレート生成です
        </Text>
      </View>

      {plan && (
        <>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="font-bold text-gray-800">Day 1〜7</Text>
            <Text className="text-sm text-gray-500">
              {doneCount} / {totalCount} 完了
            </Text>
          </View>

          {plan.days.map((d) => {
            const open = openDay === d.day;
            const dayDone = d.missions.filter((m) => m.done).length;
            return (
              <View key={d.day} className="mb-3 rounded-2xl bg-white shadow-sm">
                <Pressable
                  onPress={() => setOpenDay(open ? null : d.day)}
                  className="flex-row items-center justify-between p-4"
                >
                  <View className="flex-row items-center">
                    <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                      <Text className="font-bold text-blue-600">D{d.day}</Text>
                    </View>
                    <View className="ml-3">
                      <Text className="font-bold text-gray-800">{d.theme}</Text>
                      <Text className="text-xs text-gray-400">
                        {dayDone}/{d.missions.length} 完了
                      </Text>
                    </View>
                  </View>
                  <Text className="text-gray-400">{open ? "▲" : "▼"}</Text>
                </Pressable>

                {open && (
                  <View className="border-t border-gray-100 px-4 pb-3">
                    {d.missions.map((m) => (
                      <Pressable
                        key={m.id}
                        onPress={() => toggleMission(d.day, m.id)}
                        className="flex-row items-center py-3"
                      >
                        <View
                          className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                            m.done
                              ? "border-green-500 bg-green-500"
                              : "border-gray-300"
                          }`}
                        >
                          {m.done && (
                            <Text className="text-xs font-bold text-white">✓</Text>
                          )}
                        </View>
                        <Text
                          className={`ml-3 flex-1 ${
                            m.done ? "text-gray-400 line-through" : "text-gray-800"
                          }`}
                        >
                          {m.title}
                        </Text>
                        <Badge
                          label={CATEGORY_LABELS[m.category]}
                          color={CATEGORY_COLORS[m.category]}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </>
      )}

      {!plan && !loading && (
        <View className="items-center py-12">
          <Text className="text-4xl">📅</Text>
          <Text className="mt-2 text-gray-500">
            診断結果に合わせた7日間プランを作りましょう
          </Text>
        </View>
      )}
      <View className="h-8" />
    </ScrollView>
  );
}
