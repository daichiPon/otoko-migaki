import React from "react";
import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { scoreColor } from "../../utils/scoreCalculator";

interface Props {
  total: number; // 0-1000
  title: string;
  size?: number;
}

// 総合モテスコアのリングゲージ
export default function ScoreRing({ total, title, size = 200 }: Props) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, total / 1000));
  const color = scoreColor(total / 10);

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#e5e7eb"
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          strokeLinecap="round"
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      <Text className="text-4xl font-bold" style={{ color }}>
        {total}
      </Text>
      <Text className="text-xs text-gray-400">/ 1000</Text>
      <Text className="mt-1 text-sm font-bold text-gray-700">「{title}」</Text>
    </View>
  );
}
