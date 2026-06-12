import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useMissionStore } from "../stores/missionStore";
import { useScoreStore } from "../stores/scoreStore";
import { useUserStore } from "../stores/userStore";

import "../global.css";

export default function RootLayout() {
  const init = useUserStore((s) => s.init);
  const session = useUserStore((s) => s.session);

  useEffect(() => {
    init();
  }, [init]);

  // ログイン後にスコア・ミッションを読み込み、Realtime購読開始
  useEffect(() => {
    if (!session) {
      useScoreStore.getState().reset();
      useMissionStore.getState().reset();
      return;
    }
    const userId = session.user.id;
    useScoreStore.getState().fetch(userId).catch(() => {});
    useMissionStore.getState().fetch(userId).catch(() => {});
    const unsubscribe = useScoreStore.getState().subscribeRealtime(userId);
    return unsubscribe;
  }, [session]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
