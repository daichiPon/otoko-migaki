import {
  STEP2_BASE,
  STEP2_OPTIONS,
  STEP4_BASE,
  STEP4_OPTIONS,
} from "../constants/diagnosis";
import { LEVELS } from "../constants/levels";
import { CATEGORIES, CategoryScores, DiagnosisAnswers } from "../types";

// 総合スコア = カテゴリ平均 × 10 − 発生中ペナルティ合計（0〜1000にクランプ）
export function calcTotalScore(
  scores: CategoryScores,
  penaltySum: number,
): number {
  const avg =
    CATEGORIES.reduce((s, c) => s + scores[c], 0) / CATEGORIES.length;
  return Math.max(0, Math.min(1000, Math.round(avg * 10) - penaltySum));
}

export function levelForScore(total: number): number {
  return [...LEVELS].reverse().find((l) => total >= l.minScore)!.level;
}

export function titleForScore(total: number): string {
  return [...LEVELS].reverse().find((l) => total >= l.minScore)!.title;
}

// 診断回答から初期カテゴリスコアを算出（ARCHITECTURE.md §6.1）
// 複数選択は「選択index → 各項目のpts」を合算
export function calcInitialScore(answers: DiagnosisAnswers): CategoryScores {
  const multi = (
    indices: number[],
    options: { pts: number }[],
    base: number,
  ) =>
    Math.min(
      100,
      base + indices.reduce((sum, i) => sum + (options[i]?.pts ?? 0), 0),
    );
  const sliders =
    answers.lifestyleSliders.reduce((a, b) => a + b, 0) /
    Math.max(1, answers.lifestyleSliders.length);

  return {
    appearance: multi(answers.appearanceChecks, STEP2_OPTIONS, STEP2_BASE),
    communication: answers.communication,
    inner: multi(answers.innerChecks, STEP4_OPTIONS, STEP4_BASE),
    lifestyle: Math.round(sliders),
    career: answers.career,
  };
}

export function weakestCategory(scores: CategoryScores) {
  return CATEGORIES.reduce((w, c) => (scores[c] < scores[w] ? c : w));
}

export function scoreColor(score: number): string {
  if (score < 40) return "#ef4444";
  if (score < 65) return "#f59e0b";
  return "#10b981";
}
