import { Link } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
} from "react-native";
import Button from "../../components/common/Button";
import PasswordInput from "../../components/common/PasswordInput";
import { isSupabaseConfigured } from "../../services/supabase";
import { useUserStore } from "../../stores/userStore";

export default function LoginScreen() {
  const signIn = useUserStore((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError(null);
    const err = await signIn(email.trim(), password);
    if (err) setError(err);
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-gray-900">OtokoMigaki</Text>
        <Text className="mt-1 text-gray-500">
          すべてを数値化し、モテる男へ磨き上げる
        </Text>

        {!isSupabaseConfigured && (
          <View className="mt-4 rounded-xl bg-yellow-50 p-3">
            <Text className="text-xs text-yellow-700">
              Supabase未設定です。.envにEXPO_PUBLIC_SUPABASE_URLとEXPO_PUBLIC_SUPABASE_ANON_KEYを設定してください。
            </Text>
          </View>
        )}

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="メールアドレス"
          autoCapitalize="none"
          keyboardType="email-address"
          className="mt-6 rounded-xl border border-gray-200 px-4 py-3.5 text-gray-800"
        />
        <View className="mt-3">
          <PasswordInput value={password} onChangeText={setPassword} />
        </View>

        {error && <Text className="mt-3 text-sm text-red-500">{error}</Text>}

        <View className="mt-5">
          <Button
            label="ログイン"
            onPress={submit}
            loading={loading}
            disabled={!email || !password}
          />
        </View>

        <Link
          href="/(auth)/register"
          replace
          className="mt-5 text-center text-blue-600"
        >
          アカウントを作成する
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
