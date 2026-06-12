import React from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";

interface Props {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  loading?: boolean;
}

export default function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
}: Props) {
  const bg =
    disabled || loading
      ? "bg-gray-300"
      : variant === "primary"
        ? "bg-blue-600"
        : variant === "danger"
          ? "bg-red-500"
          : "bg-white border border-gray-300";
  const textColor =
    variant === "secondary" && !disabled ? "text-gray-700" : "text-white";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`items-center rounded-xl py-4 ${bg}`}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text className={`text-base font-bold ${textColor}`}>{label}</Text>
      )}
    </Pressable>
  );
}
