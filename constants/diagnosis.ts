// 初回診断7ステップの設問定義（ARCHITECTURE.md §6.1）
// step1:単一 step2:複数 step3:単一 step4:複数 step5:スライダー×3 step6:単一 step7:複数(目標)

export interface SingleOption {
  label: string;
  value: number; // 0-100
}

export interface MultiOption {
  label: string;
  pts: number; // 加点
}

export const STEP_TITLES = [
  "現状把握",
  "外見チェック",
  "コミュニケーション力",
  "内面・趣味・教養",
  "生活力",
  "仕事・将来性",
  "目標設定",
];

export const STEP1_OPTIONS: SingleOption[] = [
  { label: "恋愛経験なし・デート経験なし", value: 10 },
  { label: "デートはしたことがある", value: 40 },
  { label: "交際経験あり（過去）", value: 70 },
  { label: "現在進行形でモテたい", value: 90 },
];

export const STEP2_OPTIONS: MultiOption[] = [
  { label: "眉毛を定期的に整えている", pts: 15 },
  { label: "月1回以上散髪している", pts: 20 },
  { label: "スキンケアの習慣がある", pts: 15 },
  { label: "服のサイズ感・色を意識している", pts: 15 },
  { label: "週2回以上運動している", pts: 20 },
];
export const STEP2_BASE = 15; // 何も該当しなくても最低15点

export const STEP3_OPTIONS: SingleOption[] = [
  { label: "初対面だと緊張して話せない", value: 10 },
  { label: "緊張するが何とか話せる", value: 40 },
  { label: "普通に会話できる", value: 70 },
  { label: "場を盛り上げられる", value: 95 },
];

export const STEP4_OPTIONS: MultiOption[] = [
  { label: "人に語れる趣味がある", pts: 20 },
  { label: "月1冊以上本を読む", pts: 20 },
  { label: "ニュース・時事を追っている", pts: 15 },
  { label: "美術館・映画など文化体験をする", pts: 15 },
];
export const STEP4_BASE = 15;

export const STEP5_SLIDERS = [
  { key: "cooking", label: "料理スキル" },
  { key: "tidiness", label: "部屋の綺麗さ" },
  { key: "finance", label: "お金の管理" },
];

export const STEP6_OPTIONS: SingleOption[] = [
  { label: "仕事は嫌々こなしている", value: 20 },
  { label: "普通にこなしている", value: 50 },
  { label: "成長を意識して働いている", value: 80 },
  { label: "明確なキャリア目標と貯蓄計画あり", value: 95 },
];

export const STEP7_OPTIONS: { label: string; tag: string }[] = [
  { label: "彼女を作る", tag: "girlfriend" },
  { label: "自分に自信をつける", tag: "confidence" },
  { label: "垢抜けて外見を変える", tag: "appearance" },
  { label: "会話力を上げる", tag: "communication" },
  { label: "生活を整える", tag: "lifestyle" },
  { label: "仕事・収入を伸ばす", tag: "career" },
];
