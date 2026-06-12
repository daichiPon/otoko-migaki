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
import { useUserStore } from "../../stores/userStore";

export default function RegisterScreen() {
  const signUp = useUserStore((s) => s.signUp);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError(null);
    const result = await signUp(name.trim(), email.trim(), password);
    if (result.error) setError(result.error);
    else if (result.needsConfirm) setNeedsConfirm(true);
    setLoading(false);
  };

  if (needsConfirm) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-4xl">📧</Text>
        <Text className="mt-3 text-xl font-bold text-gray-900">
          確認メールを送信しました
        </Text>
        <Text className="mt-2 text-center text-gray-500">
          メール内のリンクを開いて登録を完了し、ログインしてください。
        </Text>
        <Link href="/(auth)/login" className="mt-6 text-blue-600">
          ログイン画面へ
        </Link>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-gray-900">アカウント作成</Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="ニックネーム"
          className="mt-6 rounded-xl border border-gray-200 px-4 py-3.5 text-gray-800"
        />
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="メールアドレス"
          autoCapitalize="none"
          keyboardType="email-address"
          className="mt-3 rounded-xl border border-gray-200 px-4 py-3.5 text-gray-800"
        />
        <View className="mt-3">
          <PasswordInput
            value={password}
            onChangeText={setPassword}
            placeholder="パスワード（6文字以上）"
          />
        </View>

        {error && <Text className="mt-3 text-sm text-red-500">{error}</Text>}

        <View className="mt-5">
          <Button
            label="登録する"
            onPress={submit}
            loading={loading}
            disabled={!name || !email || password.length < 6}
          />
        </View>

        <Link
          href="/(auth)/login"
          replace
          className="mt-5 text-center text-blue-600"
        >
          ログインはこちら
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
