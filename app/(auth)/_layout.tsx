import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useUserStore } from "../../stores/userStore";

export default function AuthLayout() {
  const { session, authReady } = useUserStore();

  if (!authReady) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (session) return <Redirect href="/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
