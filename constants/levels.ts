// レベル・称号テーブル（ARCHITECTURE.md §5）総合スコア0-1000を100刻みで10段階
export const LEVELS: { level: number; minScore: number; title: string }[] = [
  { level: 1, minScore: 0, title: "修行前の素朴な男" },
  { level: 2, minScore: 100, title: "気づき始めた青年" },
  { level: 3, minScore: 200, title: "修行中の侍" },
  { level: 4, minScore: 300, title: "街で光り始めた男" },
  { level: 5, minScore: 400, title: "垢抜けた好青年" },
  { level: 6, minScore: 500, title: "モテ街道まっしぐら" },
  { level: 7, minScore: 600, title: "周囲が振り返る男" },
  { level: 8, minScore: 700, title: "異性から目を奪う男" },
  { level: 9, minScore: 800, title: "モテオーラの使い手" },
  { level: 10, minScore: 900, title: "伝説のモテ男" },
];
