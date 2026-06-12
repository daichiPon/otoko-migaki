import React from "react";
import { View } from "react-native";

interface Props {
  ratio: number; // 0-1
  color?: string;
  height?: number;
}

export default function ProgressBar({
  ratio,
  color = "#2563eb",
  height = 8,
}: Props) {
  return (
    <View
      className="w-full rounded-full bg-gray-200"
      style={{ height }}
    >
      <View
        className="rounded-full"
        style={{
          height,
          width: `${Math.max(0, Math.min(1, ratio)) * 100}%`,
          backgroundColor: color,
        }}
      />
    </View>
  );
}
