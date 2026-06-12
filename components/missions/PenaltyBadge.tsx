import React from "react";
import { Text, View } from "react-native";

export default function PenaltyBadge({ penalty }: { penalty: number }) {
  if (penalty <= 0) return null;
  return (
    <View className="rounded-full bg-red-100 px-2 py-0.5">
      <Text className="text-xs font-bold text-red-600">-{penalty}pt 発生中</Text>
    </View>
  );
}
