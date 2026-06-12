// 放置ペナルティ加速ルール（ARCHITECTURE.md §5 複利ペナルティ）
//   〜 freqDays      : ×0   （緑）
//   freqDays〜1.5倍  : ×1.0 （黄）
//   1.5倍〜2倍       : ×1.5 （赤）
//   2倍超            : ×2.0 （赤）
export const PENALTY_TIERS: { maxRatio: number; multiplier: number }[] = [
  { maxRatio: 1.0, multiplier: 0 },
  { maxRatio: 1.5, multiplier: 1.0 },
  { maxRatio: 2.0, multiplier: 1.5 },
  { maxRatio: Infinity, multiplier: 2.0 },
];
