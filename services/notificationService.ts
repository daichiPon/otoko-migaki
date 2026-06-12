import * as Notifications from "expo-notifications";
import { Mission } from "../types";
import { CATEGORY_LABELS } from "../types/score";
import { daysSince } from "../utils/dateUtils";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// 通知を全再スケジュール（ARCHITECTURE.md §9）
// - デイリーリマインド 毎朝8時
// - ペナルティ予告: 期限24時間前
// - ペナルティ発動: 期限超過時点
export async function rescheduleAll(missions: Mission[]): Promise<void> {
  const granted = await requestNotificationPermission();
  if (!granted) return;

  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "今日のミッションを確認しよう",
      body: "ストリーク継続中！スコアを守るために放置ミッションをチェック",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });

  const now = Date.now();
  for (const m of missions) {
    if (!m.is_active || !m.last_done_at) continue;
    const deadline =
      new Date(m.last_done_at).getTime() + m.freq_days * 86400000;
    const warnAt = deadline - 86400000;

    if (warnAt > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "ペナルティ予告",
          body: `「${m.title}」から${m.freq_days - 1}日。明日でペナルティ発動します`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(warnAt),
        },
      });
    }
    if (deadline > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "ペナルティ発動",
          body: `「${m.title}」が期限超過。${CATEGORY_LABELS[m.category]}スコアが-${m.penalty_pts}ptされています`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(deadline),
        },
      });
    } else if (daysSince(m.last_done_at) > m.freq_days) {
      // すでに超過中のものは即時通知はしない（アプリ内バナーで表示）
    }
  }
}
