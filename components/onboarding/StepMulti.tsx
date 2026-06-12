import React from "react";
import { Pressable, Text, View } from "react-native";

interface Props {
  options: { label: string; key: string | number }[];
  selectedKeys: (string | number)[];
  onToggle: (key: string | number) => void;
  hint?: string;
}

export default function StepMulti({
  options,
  selectedKeys,
  onToggle,
  hint = "当てはまるものをすべて選択（なければそのまま次へ）",
}: Props) {
  return (
    <View>
      <Text className="mb-2 text-xs text-gray-400">{hint}</Text>
      {options.map((o) => {
        const isSelected = selectedKeys.includes(o.key);
        return (
          <Pressable
            key={String(o.key)}
            onPress={() => onToggle(o.key)}
            className={`mb-2 flex-row items-center rounded-xl border px-4 py-3.5 ${
              isSelected ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white"
            }`}
          >
            <View
              className={`mr-3 h-5 w-5 items-center justify-center rounded border-2 ${
                isSelected ? "border-blue-600 bg-blue-600" : "border-gray-300"
              }`}
            >
              {isSelected && (
                <Text className="text-xs font-bold text-white">✓</Text>
              )}
            </View>
            <Text
              className={isSelected ? "font-bold text-blue-600" : "text-gray-700"}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
