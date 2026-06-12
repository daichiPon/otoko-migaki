import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../../../components/common/Button";
import ProgressBar from "../../../components/common/ProgressBar";
import StepMulti from "../../../components/onboarding/StepMulti";
import StepSingle from "../../../components/onboarding/StepSingle";
import StepSlider from "../../../components/onboarding/StepSlider";
import {
  STEP1_OPTIONS,
  STEP2_OPTIONS,
  STEP3_OPTIONS,
  STEP4_OPTIONS,
  STEP5_SLIDERS,
  STEP6_OPTIONS,
  STEP7_OPTIONS,
  STEP_TITLES,
} from "../../../constants/diagnosis";
import { useOnboardingStore } from "../../../stores/onboardingStore";

const TOTAL_STEPS = 7;

export default function OnboardingStep() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const step = Math.min(TOTAL_STEPS, Math.max(1, parseInt(id ?? "1", 10) || 1));
  const { answers, setAnswer } = useOnboardingStore();

  // 各ステップの回答済み判定（複数選択は0個でも進める）
  const canProceed =
    step === 1
      ? answers.experience >= 0
      : step === 3
        ? answers.communication >= 0
        : step === 6
          ? answers.career >= 0
          : true;

  const next = () => {
    if (step < TOTAL_STEPS)
      router.push({
        pathname: "/(onboarding)/step/[id]",
        params: { id: String(step + 1) },
      });
    else router.push("/(onboarding)/result");
  };

  const toggleMulti = (
    key: "appearanceChecks" | "innerChecks",
    index: number,
  ) => {
    const cur = answers[key];
    setAnswer(
      key,
      cur.includes(index) ? cur.filter((i) => i !== index) : [...cur, index],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-6 pt-4">
        <ProgressBar ratio={step / TOTAL_STEPS} />
        <Text className="mt-3 text-sm text-gray-400">
          Step {step} / {TOTAL_STEPS}
        </Text>
        <Text className="mt-1 text-2xl font-bold text-gray-900">
          {STEP_TITLES[step - 1]}
        </Text>
      </View>

      <ScrollView className="mt-4 flex-1 px-6">
        {step === 1 && (
          <StepSingle
            options={STEP1_OPTIONS}
            selected={answers.experience}
            onSelect={(v) => setAnswer("experience", v)}
          />
        )}
        {step === 2 && (
          <StepMulti
            options={STEP2_OPTIONS.map((o, i) => ({ label: o.label, key: i }))}
            selectedKeys={answers.appearanceChecks}
            onToggle={(k) => toggleMulti("appearanceChecks", k as number)}
          />
        )}
        {step === 3 && (
          <StepSingle
            options={STEP3_OPTIONS}
            selected={answers.communication}
            onSelect={(v) => setAnswer("communication", v)}
          />
        )}
        {step === 4 && (
          <StepMulti
            options={STEP4_OPTIONS.map((o, i) => ({ label: o.label, key: i }))}
            selectedKeys={answers.innerChecks}
            onToggle={(k) => toggleMulti("innerChecks", k as number)}
          />
        )}
        {step === 5 && (
          <View className="pt-2">
            {STEP5_SLIDERS.map((s, i) => (
              <StepSlider
                key={s.key}
                label={s.label}
                value={answers.lifestyleSliders[i]}
                onChange={(v) => {
                  const sliders = [...answers.lifestyleSliders];
                  sliders[i] = v;
                  setAnswer("lifestyleSliders", sliders);
                }}
              />
            ))}
          </View>
        )}
        {step === 6 && (
          <StepSingle
            options={STEP6_OPTIONS}
            selected={answers.career}
            onSelect={(v) => setAnswer("career", v)}
          />
        )}
        {step === 7 && (
          <StepMulti
            options={STEP7_OPTIONS.map((o) => ({ label: o.label, key: o.tag }))}
            selectedKeys={answers.goals}
            onToggle={(k) => {
              const cur = answers.goals;
              const tag = k as string;
              setAnswer(
                "goals",
                cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag],
              );
            }}
            hint="目標を選択（複数可）"
          />
        )}
      </ScrollView>

      <View className="flex-row gap-3 px-6 pb-6">
        <Pressable
          onPress={() => router.back()}
          className="items-center justify-center rounded-xl border border-gray-300 px-6 py-4"
        >
          <Text className="text-gray-600">戻る</Text>
        </Pressable>
        <View className="flex-1">
          <Button
            label={step === TOTAL_STEPS ? "診断結果を見る" : "次へ"}
            onPress={next}
            disabled={!canProceed}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
