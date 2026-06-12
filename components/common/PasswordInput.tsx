import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

// 目アイコンで表示/非表示を切り替えられるパスワード入力
export default function PasswordInput({
  value,
  onChangeText,
  placeholder = "パスワード",
}: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View className="flex-row items-center rounded-xl border border-gray-200">
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={!visible}
        autoCapitalize="none"
        className="flex-1 px-4 py-3.5 text-gray-800"
      />
      <Pressable
        onPress={() => setVisible(!visible)}
        className="px-3 py-3"
        hitSlop={8}
      >
        <Ionicons
          name={visible ? "eye-off" : "eye"}
          size={20}
          color="#9ca3af"
        />
      </Pressable>
    </View>
  );
}
