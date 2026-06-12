import { Redirect, Stack } from "expo-router";
import { useUserStore } from "../../stores/userStore";

export default function OnboardingLayout() {
  const { session, authReady } = useUserStore();

  if (authReady && !session) return <Redirect href="/(auth)/login" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
