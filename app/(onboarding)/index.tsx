import { useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../../components/common/Button";
import { useOnboardingStore } from "../../stores/onboardingStore";

export default function OnboardingStart() {
  const router = useRouter();
  const reset = useOnboardingStore((s) => s.reset);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-5xl">💪</Text>
        <Text className="mt-4 text-2xl font-bold text-gray-900">初回診断</Text>
        <Text className="mt-2 text-center text-gray-500">
          7つの質問であなたの「モテスコア」を診断します。{"\n"}
          正直に答えるほど、最適な改善プランが作れます。
        </Text>
        <View className="mt-8 w-full">
          <Button
            label="診断をはじめる（約2分）"
            onPress={() => {
              reset();
              router.push({
                pathname: "/(onboarding)/step/[id]",
                params: { id: "1" },
              });
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
