import React from "react";
import { Text, View } from "react-native";

interface Props {
  label: string;
  color: string; // 文字色。背景は20%透過
  icon?: string;
}

export default function Badge({ label, color, icon }: Props) {
  return (
    <View
      className="flex-row items-center rounded-full px-2 py-0.5"
      style={{ backgroundColor: `${color}20` }}
    >
      {icon ? <Text className="mr-1 text-xs">{icon}</Text> : null}
      <Text className="text-xs" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
