import React from "react";
import { Pressable, Text, View } from "react-native";
import { SingleOption } from "../../constants/diagnosis";

interface Props {
  options: SingleOption[];
  selected: number; // value（未選択は-1）
  onSelect: (value: number) => void;
}

export default function StepSingle({ options, selected, onSelect }: Props) {
  return (
    <View>
      {options.map((o) => {
        const isSelected = selected === o.value;
        return (
          <Pressable
            key={o.label}
            onPress={() => onSelect(o.value)}
            className={`mb-2 rounded-xl border px-4 py-3.5 ${
              isSelected ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white"
            }`}
          >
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
