import React from "react";
import { Pressable, Text, View } from "react-native";

interface Props {
  label: string;
  value: number; // 0-100
  onChange: (value: number) => void;
}

// 0〜100を10刻みのタップ式トラックで入力（外部ライブラリ不使用）
export default function StepSlider({ label, value, onChange }: Props) {
  const steps = Array.from({ length: 11 }, (_, i) => i * 10);
  return (
    <View className="mb-5">
      <View className="flex-row items-center justify-between">
        <Text className="font-bold text-gray-800">{label}</Text>
        <Text className="font-bold text-blue-600">{value}</Text>
      </View>
      <View className="mt-2 flex-row items-center">
        {steps.map((s) => (
          <Pressable
            key={s}
            onPress={() => onChange(s)}
            className="flex-1 items-center py-2"
            hitSlop={4}
          >
            <View
              className={`rounded-full ${
                s <= value ? "bg-blue-600" : "bg-gray-200"
              }`}
              style={{
                width: s === value ? 16 : 10,
                height: s === value ? 16 : 10,
              }}
            />
          </Pressable>
        ))}
      </View>
      <View className="flex-row justify-between">
        <Text className="text-xs text-gray-400">苦手</Text>
        <Text className="text-xs text-gray-400">得意</Text>
      </View>
    </View>
  );
}
