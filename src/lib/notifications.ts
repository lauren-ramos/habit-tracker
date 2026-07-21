import * as Notifications from 'expo-notifications';

import type { Frequency } from '@/types/domain';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type ReminderHabit = {
  id: string;
  frequency: Frequency;
  reminder_time: string | null;
  title: string;
};

function weekdayIds(habitId: string): string[] {
  return Array.from({ length: 7 }, (_, day) => `${habitId}_wd${day}`);
}

function monthDayIds(habitId: string): string[] {
  return Array.from({ length: 31 }, (_, i) => `${habitId}_md${i + 1}`);
}

function allPossibleIds(habitId: string): string[] {
  return [habitId, ...weekdayIds(habitId), ...monthDayIds(habitId)];
}

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelHabitReminders(habitId: string): Promise<void> {
  await Promise.all(
    allPossibleIds(habitId).map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {}))
  );
}

/**
 * Schedules local reminders for a habit based on its frequency and reminder_time.
 * Interval habits get an approximate "every N days" reminder (a repeating time interval
 * anchored to the moment scheduling runs, not the habit's original anchor date) since
 * expo-notifications has no native "every N days" trigger.
 */
export async function scheduleHabitReminders(habit: ReminderHabit): Promise<void> {
  await cancelHabitReminders(habit.id);
  if (!habit.reminder_time) return;

  const [hourStr, minuteStr] = habit.reminder_time.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return;

  const granted = await ensureNotificationPermission();
  if (!granted) return;

  const content = {
    title: `⏰ ${habit.title}`,
    body: 'Não perca sua sequência hoje. Toque para fazer seu check-in.',
    sound: true,
  };

  switch (habit.frequency.type) {
    case 'daily':
      await Notifications.scheduleNotificationAsync({
        identifier: habit.id,
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
      });
      break;
    case 'weekdays':
      await Promise.all(
        habit.frequency.days.map((day) =>
          Notifications.scheduleNotificationAsync({
            identifier: `${habit.id}_wd${day}`,
            content,
            trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: day + 1, hour, minute },
          })
        )
      );
      break;
    case 'monthly':
      await Promise.all(
        habit.frequency.daysOfMonth.map((day) =>
          Notifications.scheduleNotificationAsync({
            identifier: `${habit.id}_md${day}`,
            content,
            trigger: { type: Notifications.SchedulableTriggerInputTypes.MONTHLY, day, hour, minute },
          })
        )
      );
      break;
    case 'interval':
      await Notifications.scheduleNotificationAsync({
        identifier: habit.id,
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.max(1, habit.frequency.everyNDays) * 86400,
          repeats: true,
        },
      });
      break;
  }
}
