import React from "react";
import { Text, View } from "react-native";
import {
  Category,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
} from "../../types";
import ProgressBar from "../common/ProgressBar";

interface Props {
  category: Category;
  score: number; // 0-100
  penalty?: number;
}

export default function CategoryCard({ category, score, penalty = 0 }: Props) {
  const color = CATEGORY_COLORS[category];
  return (
    <View className="mb-2 rounded-xl bg-white p-3 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-gray-700">{CATEGORY_LABELS[category]}</Text>
        <View className="flex-row items-center">
          {penalty > 0 && (
            <Text className="mr-2 text-xs font-bold text-red-500">
              -{penalty}pt
            </Text>
          )}
          <Text className="text-base font-bold" style={{ color }}>
            {score}
            <Text className="text-xs text-gray-400"> /100</Text>
          </Text>
        </View>
      </View>
      <View className="mt-2">
        <ProgressBar ratio={score / 100} color={color} height={6} />
      </View>
    </View>
  );
}
