import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { useHabits } from '@/hooks/useHabits';
import { useProfile } from '@/hooks/useProfile';
import { addDays, toDateKey } from '@/lib/dateUtils';
import { processMissedDays } from '@/lib/gamification';
import { supabase } from '@/lib/supabase';
import type { HabitLog } from '@/types/domain';

/** Runs once per session: catches up HP penalties for any days missed since last app open. */
export function useSyncProfile() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const { data: profile } = useProfile();
  const { data: habits } = useHabits();
  const queryClient = useQueryClient();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!userId || !profile || !habits || hasRun.current) return;

    const todayKey = toDateKey(new Date());
    if (profile.last_processed_date >= todayKey) return;

    hasRun.current = true;

    (async () => {
      const fromKey = toDateKey(addDays(new Date(profile.last_processed_date), 1));
      const toKey = toDateKey(addDays(new Date(todayKey), -1));

      let logs: HabitLog[] = [];
      if (fromKey <= toKey) {
        const { data, error } = await supabase
          .from('habit_logs')
          .select('*')
          .eq('user_id', userId)
          .gte('date', fromKey)
          .lte('date', toKey);
        if (!error && data) logs = data;
      }

      const logsMap = new Map(logs.map((l) => [`${l.habit_id}_${l.date}`, l]));
      const result = processMissedDays(profile, habits, logsMap, todayKey);

      if (result.hp !== profile.hp || result.last_processed_date !== profile.last_processed_date) {
        await supabase
          .from('profiles')
          .update({ hp: result.hp, last_processed_date: result.last_processed_date })
          .eq('id', userId);
        queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      }
    })();
  }, [userId, profile, habits, queryClient]);
}
