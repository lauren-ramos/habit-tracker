import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { fromDateKey, toDateKey } from '@/lib/dateUtils';
import { applyXpGain, computeStreak, rewardWithStreak } from '@/lib/gamification';
import { cancelHabitReminders, scheduleHabitReminders } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database';
import type { Habit, HabitLog, Profile } from '@/types/domain';

export function useHabits() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: ['habits', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Habit[]> => {
      const { data, error } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', userId!)
        .eq('is_archived', false)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as unknown as Habit[];
    },
  });
}

export function useHabit(habitId: string | undefined) {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: ['habit', habitId],
    enabled: !!userId && !!habitId,
    queryFn: async (): Promise<Habit> => {
      const { data, error } = await supabase.from('habits').select('*').eq('id', habitId!).single();
      if (error) throw error;
      return data as unknown as Habit;
    },
  });
}

export function useHabitLogsInRange(fromKey: string, toKey: string) {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useQuery({
    queryKey: ['habitLogs', userId, fromKey, toKey],
    enabled: !!userId,
    queryFn: async (): Promise<HabitLog[]> => {
      const { data, error } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('user_id', userId!)
        .gte('date', fromKey)
        .lte('date', toKey);
      if (error) throw error;
      return data;
    },
  });
}

export function useHabitLogsForHabit(habitId: string | undefined) {
  return useQuery({
    queryKey: ['habitLogs', 'byHabit', habitId],
    enabled: !!habitId,
    queryFn: async (): Promise<HabitLog[]> => {
      const { data, error } = await supabase.from('habit_logs').select('*').eq('habit_id', habitId!);
      if (error) throw error;
      return data;
    },
  });
}

export function useCheckIn() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ habit, dateKey }: { habit: Habit; dateKey: string }) => {
      if (!userId) throw new Error('Not authenticated');

      const { data: existingLog } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('habit_id', habit.id)
        .eq('date', dateKey)
        .maybeSingle();

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (profileError) throw profileError;

      const willComplete = !existingLog?.completed;

      if (willComplete) {
        const { data: priorLogs, error: priorLogsError } = await supabase
          .from('habit_logs')
          .select('*')
          .eq('habit_id', habit.id)
          .neq('date', dateKey);
        if (priorLogsError) throw priorLogsError;

        const priorStreak = computeStreak(habit, priorLogs ?? [], fromDateKey(dateKey));
        const newStreak = priorStreak + 1;
        const reward = rewardWithStreak(habit.difficulty, newStreak);
        const nextLevelState = applyXpGain(profile, reward.xp);

        const { error: logError } = await supabase.from('habit_logs').upsert(
          {
            habit_id: habit.id,
            user_id: userId,
            date: dateKey,
            checkins_done: habit.daily_checkins,
            completed: true,
            xp_earned: reward.xp,
            gems_earned: reward.gems,
          },
          { onConflict: 'habit_id,date' }
        );
        if (logError) throw logError;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({ ...nextLevelState, gems: profile.gems + reward.gems })
          .eq('id', userId);
        if (updateError) throw updateError;

        return { streak: newStreak, ...reward };
      } else {
        // Undo a check-in: give back the XP/gems clamped at zero. We intentionally
        // don't de-level the character to avoid edge cases from multiple undo/redo.
        const { error: logError } = await supabase
          .from('habit_logs')
          .update({ checkins_done: 0, completed: false, xp_earned: 0, gems_earned: 0 })
          .eq('id', existingLog!.id);
        if (logError) throw logError;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            xp: Math.max(0, profile.xp - (existingLog?.xp_earned ?? 0)),
            gems: Math.max(0, profile.gems - (existingLog?.gems_earned ?? 0)),
          })
          .eq('id', userId);
        if (updateError) throw updateError;

        return null;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['habitLogs'] });
    },
  });
}

export type HabitFormInput = Omit<Habit, 'id' | 'user_id' | 'created_at' | 'is_archived'>;

export function useCreateHabit() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: HabitFormInput) => {
      if (!userId) throw new Error('Not authenticated');
      const { data, error } = await supabase.from('habits').insert({ ...input, user_id: userId }).select().single();
      if (error) throw error;
      const habit = data as unknown as Habit;
      await scheduleHabitReminders(habit).catch(() => {});
      return habit;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habits', userId] }),
  });
}

export function useUpdateHabit() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Partial<HabitFormInput> }) => {
      const { data, error } = await supabase.from('habits').update(input).eq('id', id).select().single();
      if (error) throw error;
      const habit = data as unknown as Habit;
      await scheduleHabitReminders(habit).catch(() => {});
      return habit;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['habits', userId] });
      queryClient.invalidateQueries({ queryKey: ['habit', variables.id] });
    },
  });
}

export function useArchiveHabit() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('habits').update({ is_archived: true }).eq('id', id);
      if (error) throw error;
      await cancelHabitReminders(id).catch(() => {});
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habits', userId] }),
  });
}

export function useUploadLogPhoto(habitId: string) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dateKey, uri }: { dateKey: string; uri: string }) => {
      if (!userId) throw new Error('Not authenticated');
      const path = `${userId}/${habitId}/${dateKey}.jpg`;

      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const { error: uploadError } = await supabase.storage
        .from('habit-photos')
        .upload(path, arrayBuffer, { contentType: 'image/jpeg', upsert: true });
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from('habit-photos').getPublicUrl(path);
      const photoUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

      const { error: logError } = await supabase
        .from('habit_logs')
        .upsert({ habit_id: habitId, user_id: userId, date: dateKey, photo_url: photoUrl }, { onConflict: 'habit_id,date' });
      if (logError) throw logError;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habitLogs'] }),
  });
}

export function useUpdateLogNote(habitId: string) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dateKey, note }: { dateKey: string; note: string }) => {
      if (!userId) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('habit_logs')
        .upsert({ habit_id: habitId, user_id: userId, date: dateKey, note: note.trim() || null }, { onConflict: 'habit_id,date' });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habitLogs'] }),
  });
}

export type HabitSubtask = Tables<'habit_subtasks'>;

export function useHabitSubtasks(habitId: string | undefined) {
  return useQuery({
    queryKey: ['habitSubtasks', habitId],
    enabled: !!habitId,
    queryFn: async (): Promise<HabitSubtask[]> => {
      const { data, error } = await supabase
        .from('habit_subtasks')
        .select('*')
        .eq('habit_id', habitId!)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddSubtask(habitId: string) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (title: string) => {
      if (!userId) throw new Error('Not authenticated');
      const { error } = await supabase.from('habit_subtasks').insert({ habit_id: habitId, user_id: userId, title });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habitSubtasks', habitId] }),
  });
}

export function useDeleteSubtask(habitId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (subtaskId: string) => {
      const { error } = await supabase.from('habit_subtasks').delete().eq('id', subtaskId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habitSubtasks', habitId] }),
  });
}

export function useToggleSubtaskForDate(habitId: string) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ dateKey, subtaskId }: { dateKey: string; subtaskId: string }) => {
      if (!userId) throw new Error('Not authenticated');
      const { data: existingLog } = await supabase
        .from('habit_logs')
        .select('subtasks_done')
        .eq('habit_id', habitId)
        .eq('date', dateKey)
        .maybeSingle();

      const current = existingLog?.subtasks_done ?? [];
      const next = current.includes(subtaskId) ? current.filter((id) => id !== subtaskId) : [...current, subtaskId];

      const { error } = await supabase
        .from('habit_logs')
        .upsert({ habit_id: habitId, user_id: userId, date: dateKey, subtasks_done: next }, { onConflict: 'habit_id,date' });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habitLogs'] }),
  });
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export type { Profile };
