import { CATEGORIES, Category, CategoryScores, PlanDay, WeeklyPlan } from "../types";
import { CATEGORY_LABELS } from "../types/score";
import { weakestCategory } from "../utils/scoreCalculator";

// ⚠️ AI機能は後フェーズ実装（ARCHITECTURE.md §6.4）。
// 本番ではSupabase Edge Functions経由でClaude APIを呼び、APIキーをサーバーサイドで管理する。
// 当面はローカルテンプレート生成のみ提供。

export async function generateWeeklyPlan(
  scores: CategoryScores,
  _freeText: string,
): Promise<WeeklyPlan> {
  // 後フェーズ: Edge Function `POST /functions/v1/generate-plan` を呼び出す
  return generateLocalPlan(scores);
}

function generateLocalPlan(scores: CategoryScores): WeeklyPlan {
  const weak = weakestCategory(scores);
  const templates: Record<Category, string[]> = {
    appearance: [
      "眉毛の形を鏡でチェックして整える",
      "化粧水を買って使ってみる",
      "全身鏡で服のサイズ感を確認する",
      "美容院を予約する",
      "筋トレを15分やる",
      "服を1着、店員に相談して買う",
      "1週間の見た目の変化を写真で比較する",
    ],
    communication: [
      "コンビニ店員に「ありがとう」を笑顔で言う",
      "同僚・友人を1人褒める",
      "雑談で質問を3回返すことを意識する",
      "電話やビデオ通話で5分以上話す",
      "初対面の人に自分から話しかける",
      "会話で相手の話を要約して返す練習をする",
      "異性のいる場（イベント・習い事等）に1回行く",
    ],
    inner: [
      "本を15分読む",
      "今日のニューストップ3を要約する",
      "趣味の時間を30分確保する",
      "新しいジャンルの本・記事を読む",
      "学んだことを誰かに話す",
      "美術館・映画など文化的な体験を1つする",
      "1週間で学んだことをメモにまとめる",
    ],
    lifestyle: [
      "机の上だけ片付ける",
      "簡単な自炊を1品作る",
      "洗濯してシーツを替える",
      "家計簿アプリを入れて今月の支出を記録",
      "冷蔵庫の中身を整理して買い出しリストを作る",
      "部屋全体を掃除して人を呼べる状態にする",
      "1週間の生活リズムを振り返って改善点を1つ決める",
    ],
    career: [
      "5年後の理想を3行で書き出す",
      "今月の貯金額を決める",
      "スキルアップの教材を15分進める",
      "キャリアの棚卸しメモを作る",
      "投資・資産形成について30分調べる",
      "目標から逆算した今月のTODOを3つ決める",
      "1週間の進捗を振り返り、来週の計画を立てる",
    ],
  };

  // Day1〜3簡単 → Day4〜5チャレンジ → Day6〜7実践（テンプレート順がその設計）
  const themes = [
    "小さな一歩",
    "習慣の種まき",
    "基礎固め",
    "少し背伸び",
    "チャレンジ",
    "実践",
    "総仕上げ",
  ];

  const days: PlanDay[] = Array.from({ length: 7 }, (_, i) => {
    const others = CATEGORIES.filter((c) => c !== weak);
    const other = others[i % others.length];
    return {
      day: i + 1,
      theme: themes[i],
      missions: [
        {
          id: `local-${i}-0`,
          title: templates[weak][i],
          category: weak,
          done: false,
        },
        {
          id: `local-${i}-1`,
          title: templates[other][i],
          category: other,
          done: false,
        },
      ],
    };
  });

  return { generatedAt: new Date().toISOString(), source: "local", days };
}

export function planFocusLabel(scores: CategoryScores): string {
  return CATEGORY_LABELS[weakestCategory(scores)];
}
