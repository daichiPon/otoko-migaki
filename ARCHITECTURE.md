# 男磨きアプリ「OtokoMigaki」設計書

> モテない男子向け自己改善アプリ。全てを数値化し、ゲーム感覚で「モテる男」へと磨き上げる。

---

## 目次

1. [アプリ概要](#1-アプリ概要)
2. [技術スタック](#2-技術スタック)
3. [アーキテクチャ構成](#3-アーキテクチャ構成)
4. [データベース設計](#4-データベース設計)
5. [スコアシステム設計](#5-スコアシステム設計)
6. [機能設計](#6-機能設計)
7. [画面構成](#7-画面構成)
8. [API設計](#8-api設計)
9. [通知設計](#9-通知設計)
10. [今後の拡張案](#10-今後の拡張案)

---

## 1. アプリ概要

### コンセプト
「モテない男子」が自己改善を習慣化するためのアプリ。外見・コミュ力・内面・生活力・将来性の5カテゴリを数値化し、放置するとスコアが落ちるペナルティシステムで継続を促す。

### ターゲットユーザー
- 20〜30代男性
- 恋愛経験が少ない・自信がない
- 自己改善への意欲はあるが継続できない

### 差別化ポイント
- **放置ペナルティ**：眉毛を整えなければスコアが下がるリアルタイム緊張感
- **AIパーソナライズ**（後で実装）：診断結果をもとにClaude APIが個人最適化されたプランを生成
- **ゲーミフィケーション**：レベル・称号・ストリーク・ランキングで継続モチベを維持

---

## 2. 技術スタック

### フロントエンド
| 技術 | バージョン | 用途 |
|------|-----------|------|
| React Native | 0.79.x | クロスプラットフォームUI |
| Expo | SDK 56 | ビルド・開発環境 |
| expo-router | 56.x | ファイルベースルーティング |
| NativeWind | 4.x | TailwindCSSベーススタイリング |
| React Native Reanimated | 3.x | アニメーション |
| Victory Native | 最新 | レーダーチャート・グラフ |

### バックエンド
| 技術 | 用途 |
|------|------|
| Supabase | DB・認証・リアルタイム・ストレージ |
| PostgreSQL | メインDB（Supabase内） |
| Supabase Edge Functions | サーバーサイドロジック |

### AI（後で実装）
| 技術 | 用途 |
|------|------|
| Claude API (claude-sonnet-4-6) | 週間プラン生成・AIコーチ |

> ⚠️ **AI機能は後フェーズで実装。** コア機能（認証・ダッシュボード・ミッション管理）が完成してから着手する。

### インフラ・ツール
| 技術 | 用途 |
|------|------|
| EAS Build | iOS/Androidビルド |
| EAS Submit | ストア申請 |
| Expo Notifications | プッシュ通知 |
| expo-secure-store | APIキー・トークンの安全な保存 |

---

## 3. アーキテクチャ構成

```
┌─────────────────────────────────────────────┐
│              React Native App               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  画面層   │  │ 状態管理  │  │ ロジック層 │  │
│  │(screens) │  │(zustand) │  │(hooks)   │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
│       └──────────────┴──────────────┘        │
│                     │                        │
│              ┌──────┴──────┐                 │
│              │  API Layer  │                 │
│              │ (services/) │                 │
│              └──────┬──────┘                 │
└─────────────────────┼───────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
    ┌────┴────┐   ┌────┴────┐   ┌───┴──────┐
    │Supabase │   │ Claude  │   │  Expo    │
    │  (DB/   │   │   API   │   │Notifica- │
    │  Auth)  │   │ ※後実装 │   │  tions   │
    └─────────┘   └─────────┘   └──────────┘
```

### フォルダ構成

```
otoko-migaki/
├── app/                          # expo-router ルーティング
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (onboarding)/
│   │   ├── index.tsx             # 診断スタート
│   │   ├── step-[id].tsx         # 各診断ステップ
│   │   └── result.tsx            # 診断結果
│   ├── (tabs)/
│   │   ├── _layout.tsx           # タブレイアウト
│   │   ├── index.tsx             # ダッシュボード
│   │   ├── missions.tsx          # ミッション一覧
│   │   ├── plan.tsx              # 週間プラン
│   │   └── profile.tsx           # プロフィール
│   └── _layout.tsx
├── components/                   # 再利用UIコンポーネント
│   ├── dashboard/
│   │   ├── ScoreRing.tsx
│   │   ├── RadarChart.tsx
│   │   └── CategoryCard.tsx
│   ├── missions/
│   │   ├── MissionCard.tsx
│   │   ├── PenaltyBadge.tsx
│   │   └── UrgencyIndicator.tsx
│   ├── onboarding/
│   │   ├── StepSingle.tsx
│   │   ├── StepMulti.tsx
│   │   └── StepSlider.tsx
│   └── common/
│       ├── Button.tsx
│       ├── ProgressBar.tsx
│       └── Badge.tsx
├── hooks/                        # カスタムフック
│   ├── useScore.ts
│   ├── useMissions.ts
│   ├── usePenalty.ts
│   └── useStreak.ts
├── services/                     # API通信・ビジネスロジック
│   ├── supabase.ts               # Supabaseクライアント
│   ├── scoreService.ts           # スコア計算
│   ├── missionService.ts         # ミッション管理
│   ├── claudeService.ts          # Claude API呼び出し（後で実装）
│   └── notificationService.ts   # 通知管理
├── stores/                       # Zustand状態管理
│   ├── userStore.ts
│   ├── scoreStore.ts
│   └── missionStore.ts
├── types/                        # TypeScript型定義
│   ├── user.ts
│   ├── mission.ts
│   └── score.ts
├── constants/                    # 定数
│   ├── missions.ts               # ミッションマスターデータ
│   ├── levels.ts                 # レベル・称号定義
│   └── penalties.ts              # ペナルティ定義
└── utils/                        # ユーティリティ
    ├── scoreCalculator.ts
    ├── penaltyCalculator.ts
    └── dateUtils.ts
```

---

## 4. データベース設計

### テーブル一覧

#### `users`
```sql
create table users (
  id            uuid references auth.users primary key,
  name          text not null,
  level         int default 1,
  total_score   int default 0,
  streak_days   int default 0,
  last_active   timestamptz default now(),
  created_at    timestamptz default now()
);
```

#### `category_scores`
```sql
create table category_scores (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references users(id) on delete cascade,
  appearance     int default 0,   -- 外見
  communication  int default 0,   -- コミュ力
  inner_self     int default 0,   -- 内面・教養
  lifestyle      int default 0,   -- 生活力
  career         int default 0,   -- 将来性
  updated_at     timestamptz default now()
);
```

#### `missions` （マスター + ユーザー別設定）
```sql
create table missions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references users(id) on delete cascade,
  title          text not null,
  description    text,
  category       text not null,   -- appearance/communication/inner/lifestyle/career
  freq_days      int not null,    -- 許容放置日数
  penalty_pts    int not null,    -- ペナルティポイント（負の値）
  reward_pts     int not null,    -- 達成ポイント
  last_done_at   timestamptz,
  is_active      boolean default true,
  created_at     timestamptz default now()
);
```

#### `mission_logs`
```sql
create table mission_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references users(id) on delete cascade,
  mission_id  uuid references missions(id) on delete cascade,
  done_at     timestamptz default now(),
  pts_earned  int
);
```

#### `score_history`
```sql
create table score_history (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references users(id) on delete cascade,
  score       int not null,
  category    text,               -- nullなら総合スコア
  reason      text,               -- 'mission_complete' | 'penalty' | 'onboarding'
  delta       int not null,       -- 増減ポイント
  recorded_at timestamptz default now()
);
```

#### `weekly_plans`（後で実装）
```sql
create table weekly_plans (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references users(id) on delete cascade,
  plan_json    jsonb not null,    -- Claude APIが生成したプランJSON
  week_start   date not null,
  is_active    boolean default true,
  created_at   timestamptz default now()
);
```

#### `achievements`
```sql
create table achievements (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references users(id) on delete cascade,
  badge_id     text not null,     -- 'first_mission' | 'streak_7' など
  earned_at    timestamptz default now()
);
```

### RLS（Row Level Security）方針
全テーブルに `user_id = auth.uid()` のポリシーを設定し、他ユーザーのデータへのアクセスを完全に遮断する。

---

## 5. スコアシステム設計

### 総合モテスコア計算式

```
総合スコア = (各カテゴリスコアの平均) × 10
           - (現在発生中のペナルティ合計)

※ カテゴリスコアは各0〜100点、総合は0〜1000点
```

### カテゴリ別スコア重み

| カテゴリ | 重み | 満点 |
|---------|------|------|
| 外見 | 20% | 200pt |
| コミュ力 | 20% | 200pt |
| 内面・教養 | 20% | 200pt |
| 生活力 | 20% | 200pt |
| 将来性 | 20% | 200pt |

### レベル・称号テーブル

| レベル | 必要スコア | 称号 |
|-------|-----------|------|
| 1 | 0〜99 | 修行前の素朴な男 |
| 2 | 100〜199 | 気づき始めた青年 |
| 3 | 200〜299 | 修行中の侍 |
| 4 | 300〜399 | 街で光り始めた男 |
| 5 | 400〜499 | 垢抜けた好青年 |
| 6 | 500〜599 | モテ街道まっしぐら |
| 7 | 600〜699 | 周囲が振り返る男 |
| 8 | 700〜799 | 異性から目を奪う男 |
| 9 | 800〜899 | モテオーラの使い手 |
| 10 | 900〜1000 | 伝説のモテ男 |

### 放置ペナルティシステム

```
ペナルティ発動条件：lastDoneAt から freqDays 日以上経過

ペナルティ加速ルール（複利ペナルティ）：
  〜 freqDays日     : ペナルティなし（緑）
  freqDays〜1.5倍   : basePenalty × 1.0（黄）
  1.5倍〜2倍        : basePenalty × 1.5（赤）
  2倍超             : basePenalty × 2.0（赤点滅）
```

### ミッションマスターデータ（主要）

| ミッション | カテゴリ | 許容日数 | 基本ペナルティ | 達成pt |
|-----------|---------|---------|--------------|--------|
| 眉毛を整える | 外見 | 14日 | -12pt | +8pt |
| 散髪に行く | 外見 | 30日 | -20pt | +15pt |
| スキンケア | 外見 | 毎日 | -6pt | +4pt |
| 靴を磨く | 外見 | 7日 | -8pt | +6pt |
| 服のコーデ記録 | 外見 | 毎日 | -5pt | +5pt |
| 筋トレ・運動 | 外見/生活力 | 2日 | -15pt | +12pt |
| 友人に連絡する | コミュ力 | 3日 | -10pt | +8pt |
| 初対面の人と話す | コミュ力 | 7日 | -8pt | +15pt |
| 本を読む（30分） | 内面 | 毎日 | -8pt | +6pt |
| 料理を作る | 生活力 | 2日 | -12pt | +10pt |
| 部屋を片付ける | 生活力 | 3日 | -10pt | +7pt |
| 家計簿を記録 | 将来性 | 毎日 | -7pt | +5pt |

---

## 6. 機能設計

### 6.1 初回診断オンボーディング（7ステップ）

**目的**：初期スコアの算出・弱点特定・初週ミッションの自動生成

| ステップ | 内容 | 形式 |
|---------|------|------|
| Step 1 | 現状のモテ経験・状況 | 単一選択 |
| Step 2 | 外見チェック | 複数選択 |
| Step 3 | コミュニケーション力 | 単一選択 |
| Step 4 | 内面・趣味・教養 | 複数選択 |
| Step 5 | 生活力自己評価 | スライダー×3 |
| Step 6 | 仕事・将来性 | 単一選択 |
| Step 7 | 目標設定 | 複数選択 |

**スコア算出ロジック**：
```typescript
const calcInitialScore = (answers: DiagnosisAnswers): CategoryScores => {
  return {
    appearance:    calcCategoryScore(answers.step2, APPEARANCE_WEIGHTS),
    communication: calcCategoryScore(answers.step3, COMM_WEIGHTS),
    inner:         calcCategoryScore(answers.step4, INNER_WEIGHTS),
    lifestyle:     calcSliderScore(answers.step5),
    career:        calcCategoryScore(answers.step6, CAREER_WEIGHTS),
  }
}
```

**診断後の自動処理**：
1. スコアをSupabaseに保存
2. 弱点カテゴリ（最低スコア）を特定
3. ~~Claude APIに診断結果・目標・空き時間を渡して週間プランを生成~~ → **後で実装**
4. ~~生成されたミッションをDBに保存~~ → **後で実装**（当面はデフォルトミッションセットを自動付与）

---

### 6.2 ダッシュボード

**表示要素**：
- 総合モテスコア（リングゲージ、0〜1000）
- レベル・称号・XPバー（次のレベルまでの進捗）
- ストリーク日数（🔥連続達成日数）
- カテゴリ別スコアカード × 5
- レーダーチャート（5軸）
- 前週比の増減表示

**リアルタイム更新**：
- Supabase Realtime でスコア変動を即時反映
- ペナルティは`useEffect`で1時間ごとにチェック・再計算

---

### 6.3 ミッション管理

**表示**：
- 緊急度別タブ（🔴緊急 / 🟡もうすぐ / 🟢余裕）
- カテゴリフィルター
- 放置日数プログレスバー
- ペナルティ発生中の警告ボックス

**完了フロー**：
```
ユーザーが「完了を記録」タップ
→ mission_logs に記録
→ missions.last_done_at を更新
→ scoreService でスコアを再計算
→ score_history に増分を記録
→ ダッシュボードにリアルタイム反映
```

**ペナルティ計算タイミング**：
- アプリ起動時
- 1時間ごとのバックグラウンド処理
- ミッション完了後

---

### 6.4 AIコーチ（Claude API）※後で実装

> ⚠️ **このセクションは後フェーズで実装。** コア機能が安定してから着手する。

**プラン生成プロンプト設計**：
```
入力：
- モテ経験レベル
- 弱点カテゴリ（上位2つ）
- 1日の空き時間
- 目標（複数）
- 自由記述（現在の悩み）
- 現在のカテゴリスコア

出力（JSON）：
- planTitle / planSub
- focusTags（重点テーマ × 3）
- advice（AIコーチからのひと言）
- days[7]（各日のミッションリスト）
  - dayLabel / theme
  - missions[]: title / why / cat / pts / time
- weeklyPts（合計獲得予定pt）
- expectedGrowth（1週間後の変化予測）
```

**難易度設計**：
- Day 1〜3：簡単（心理的ハードルが低いもの）
- Day 4〜5：少しチャレンジ
- Day 6〜7：実践的（人と関わるもの）

---

### 6.5 実績・ゲーミフィケーション

**バッジ一覧（予定）**：

| バッジID | 名前 | 条件 |
|---------|------|------|
| first_mission | 第一歩 | 初ミッション完了 |
| streak_3 | 3日連続 | 3日連続達成 |
| streak_7 | 一週間の男 | 7日連続達成 |
| streak_30 | 鉄の意志 | 30日連続達成 |
| appearance_50 | 外見覚醒 | 外見スコア50超 |
| first_haircut | 散髪デビュー | 散髪ミッション初完了 |
| social_butterfly | 社交の芽 | コミュ力ミッション10回完了 |
| level_5 | 垢抜けた男 | レベル5到達 |

---

## 7. 画面構成

```
アプリ起動
  │
  ├── 未ログイン → (auth)/login.tsx
  │     └── (auth)/register.tsx
  │
  ├── ログイン済み・初回 → (onboarding)/
  │     ├── index.tsx（スタート画面）
  │     ├── step-1.tsx 〜 step-7.tsx
  │     └── result.tsx（診断結果・称号発表）
  │
  └── ログイン済み・2回目以降 → (tabs)/
        ├── index.tsx          ダッシュボード
        ├── missions.tsx       ミッション一覧
        ├── plan.tsx           週間プラン（後で実装・AI機能）
        └── profile.tsx        プロフィール・実績
```

---

## 8. API設計

### Claude API呼び出し（後で実装）

> ⚠️ **AI機能実装フェーズまでスキップ。** 設計参考として残す。

```typescript
// services/claudeService.ts
export const generateWeeklyPlan = async (
  userProfile: UserProfile,
  diagnosisResult: DiagnosisResult
): Promise<WeeklyPlan> => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      messages: [{ role: 'user', content: buildPlanPrompt(userProfile, diagnosisResult) }]
    })
  })
  // ...
}
```

### Supabase Edge Functions（後で実装）

| エンドポイント | 処理 |
|-------------|------|
| `POST /functions/v1/calc-penalty` | 全ユーザーのペナルティ一括計算（定期実行） |
| `POST /functions/v1/generate-plan` | Claude API呼び出し（APIキーをサーバーサイドで管理）※後で実装 |

---

## 9. 通知設計

### 通知トリガー一覧

| トリガー | タイミング | メッセージ例 |
|---------|-----------|------------|
| ペナルティ予告 | 期限の24時間前 | 「眉毛を整えてから13日。明日でペナルティ発動します」 |
| ペナルティ発動 | 期限超過時 | 「散髪から30日経過。外見スコアが-20ptされています」 |
| デイリーリマインド | 毎朝8時 | 「今日のミッションを確認しよう。ストリーク継続中！」 |
| ストリーク継続 | 達成後 | 「🔥 7日連続達成！称号が変わりました」 |
| レベルアップ | スコア更新時 | 「レベルアップ！称号が『修行中の侍』になりました」 |

---

## 10. 今後の拡張案

### Phase 2
- [ ] AIコーチとのチャット機能（会話形式でアドバイス）
- [ ] 写真アップロードによる外見診断（服装チェック）
- [ ] 週間ランキング（匿名）

### Phase 3
- [ ] コミュニティ機能（同じ目標を持つユーザーと繋がる）
- [ ] 有料プラン（AIコーチ無制限・詳細分析レポート）
- [ ] Apple Health / ヘルスケア連携（運動データ自動取得）

---

*最終更新：2026年6月*
*バージョン：v1.0.0-draft*