import React from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Polygon, Text as SvgText } from "react-native-svg";
import { CATEGORIES, CATEGORY_LABELS, CategoryScores } from "../../types";

interface Props {
  scores: CategoryScores;
  size?: number;
}

export default function RadarChart({ scores, size = 280 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.34;
  const n = CATEGORIES.length;

  const point = (index: number, value: number): [number, number] => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    const r = (radius * value) / 100;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const gridLevels = [25, 50, 75, 100];
  const dataPoints = CATEGORIES.map((c, i) => point(i, scores[c]));
  const polygonPoints = dataPoints.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <View>
      <Svg width={size} height={size}>
        {gridLevels.map((level) => (
          <Polygon
            key={level}
            points={CATEGORIES.map((_, i) => point(i, level).join(",")).join(" ")}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={1}
          />
        ))}
        {CATEGORIES.map((_, i) => {
          const [x, y] = point(i, 100);
          return (
            <Line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#e5e7eb"
              strokeWidth={1}
            />
          );
        })}
        <Polygon
          points={polygonPoints}
          fill="rgba(37, 99, 235, 0.25)"
          stroke="#2563eb"
          strokeWidth={2}
        />
        {dataPoints.map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={4} fill="#2563eb" />
        ))}
        {CATEGORIES.map((c, i) => {
          const [x, y] = point(i, 128);
          return (
            <SvgText
              key={c}
              x={x}
              y={y + 4}
              fontSize={12}
              fill="#374151"
              textAnchor="middle"
            >
              {CATEGORY_LABELS[c]}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
}
