import React from "react";
import { Text, View } from "react-native";
import { Urgency } from "../../types";
import { URGENCY_COLORS, URGENCY_LABELS } from "../../utils/penaltyCalculator";

export default function UrgencyIndicator({ urgency }: { urgency: Urgency }) {
  return (
    <View className="flex-row items-center">
      <View
        className="mr-1.5 h-2.5 w-2.5 rounded-full"
        style={{ backgroundColor: URGENCY_COLORS[urgency] }}
      />
      <Text className="text-xs" style={{ color: URGENCY_COLORS[urgency] }}>
        {URGENCY_LABELS[urgency]}
      </Text>
    </View>
  );
}
