import { useEffect, useRef } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useHabits } from '@/hooks/useHabits';
import { ensureNotificationPermission, scheduleHabitReminders } from '@/lib/notifications';

/** Runs once per session: (re)schedules local reminders for every habit that has one set. */
export function useSyncReminders() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const { data: habits } = useHabits();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!userId || !habits || hasRun.current) return;
    hasRun.current = true;

    (async () => {
      const withReminders = habits.filter((h) => h.reminder_time);
      if (withReminders.length === 0) return;

      const granted = await ensureNotificationPermission();
      if (!granted) return;

      for (const habit of withReminders) {
        await scheduleHabitReminders(habit).catch(() => {});
      }
    })();
  }, [userId, habits]);
}
