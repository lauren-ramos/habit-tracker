import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { Alert } from 'react-native';

import { useAuth } from '@/hooks/useAuth';
import { useHabits } from '@/hooks/useHabits';
import { useProfile } from '@/hooks/useProfile';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database';
import type { HabitLog } from '@/types/domain';

export type UnlockedAchievement = Tables<'user_achievements'>;

export function useUnlockedAchievements() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: ['achievements', userId],
    enabled: !!userId,
    queryFn: async (): Promise<UnlockedAchievement[]> => {
      const { data, error } = await supabase.from('user_achievements').select('*').eq('user_id', userId!);
      if (error) throw error;
      return data;
    },
  });
}

/** Runs once per session: evaluates achievement definitions against current data and unlocks new ones. */
export function useEvaluateAchievements() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const { data: habits } = useHabits();
  const { data: profile } = useProfile();
  const { data: unlocked } = useUnlockedAchievements();
  const queryClient = useQueryClient();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!userId || !habits || !profile || !unlocked || hasRun.current) return;
    hasRun.current = true;

    (async () => {
      const { data: completedLogs, error } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('completed', true);
      if (error) return;

      const unlockedKeys = new Set(unlocked.map((a) => a.achievement_key));
      const ctx = { habits, completedLogs: (completedLogs ?? []) as HabitLog[], level: profile.level };

      const newlyUnlocked = ACHIEVEMENTS.filter((def) => !unlockedKeys.has(def.key) && def.evaluate(ctx));
      if (newlyUnlocked.length === 0) return;

      const { error: insertError } = await supabase
        .from('user_achievements')
        .insert(newlyUnlocked.map((def) => ({ user_id: userId, achievement_key: def.key })));
      if (insertError) return;

      const gemsEarned = newlyUnlocked.reduce((sum, def) => sum + def.gemsReward, 0);
      await supabase
        .from('profiles')
        .update({ gems: profile.gems + gemsEarned })
        .eq('id', userId);

      queryClient.invalidateQueries({ queryKey: ['achievements', userId] });
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });

      const names = newlyUnlocked.map((def) => `${def.icon} ${def.title}`).join('\n');
      Alert.alert('Conquista desbloqueada!', `${names}\n\n+${gemsEarned} 💎`);
    })();
  }, [userId, habits, profile, unlocked, queryClient]);
}
