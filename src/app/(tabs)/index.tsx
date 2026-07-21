import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CharacterCard } from '@/components/CharacterCard';
import { EmptyState } from '@/components/EmptyState';
import { FAB } from '@/components/FAB';
import { HabitRow } from '@/components/HabitRow';
import { SectionLabel } from '@/components/SectionLabel';
import { StatHeader } from '@/components/StatHeader';
import { WeekStrip } from '@/components/WeekStrip';
import { DIFFICULTY_META, Spacing, type ThemeColors } from '@/constants/theme';
import { useCheckIn, useHabitLogsInRange, useHabits } from '@/hooks/useHabits';
import { useProfile } from '@/hooks/useProfile';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { toDateKey } from '@/lib/dateUtils';
import { isHabitScheduledOnDate } from '@/types/domain';

export default function TodayScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateKey = toDateKey(selectedDate);
  const isToday = dateKey === toDateKey(new Date());

  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = useProfile();
  const { data: habits, isLoading: habitsLoading, refetch: refetchHabits } = useHabits();
  const {
    data: logs,
    isLoading: logsLoading,
    refetch: refetchLogs,
  } = useHabitLogsInRange(dateKey, dateKey);
  const checkIn = useCheckIn();

  const [toast, setToast] = useState<string | null>(null);

  const logsByHabit = useMemo(() => new Map((logs ?? []).map((l) => [l.habit_id, l])), [logs]);

  const { scheduled, unscheduled } = useMemo(() => {
    const scheduled: typeof habits = [];
    const unscheduled: typeof habits = [];
    for (const habit of habits ?? []) {
      if (isHabitScheduledOnDate(habit, selectedDate)) scheduled?.push(habit);
      else unscheduled?.push(habit);
    }
    return { scheduled: scheduled ?? [], unscheduled: unscheduled ?? [] };
  }, [habits, selectedDate]);

  const completedCount = scheduled.filter((h) => logsByHabit.get(h.id)?.completed).length;

  async function handleToggle(habit: NonNullable<typeof habits>[number]) {
    if (dateKey > toDateKey(new Date())) return;
    const wasCompleted = logsByHabit.get(habit.id)?.completed;
    const result = await checkIn.mutateAsync({ habit, dateKey });
    if (!wasCompleted && result) {
      const bonus = result.multiplier > 1 ? `  🔥 ×${result.multiplier}` : '';
      setToast(`+${result.xp} XP  ·  +${result.gems} 💎${bonus}`);
      setTimeout(() => setToast(null), 1600);
    }
  }

  const isLoading = profileLoading || habitsLoading || logsLoading;

  if (isLoading || !profile) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              refetchProfile();
              refetchHabits();
              refetchLogs();
            }}
            tintColor={Colors.primary}
          />
        }>
        <StatHeader level={profile.level} hp={profile.hp} maxHp={profile.max_hp} gems={profile.gems} />

        <CharacterCard
          avatarKey={profile.avatar_key}
          xp={profile.xp}
          xpToNext={profile.xp_to_next}
          completed={completedCount}
          total={scheduled.length}
        />

        <WeekStrip selectedDate={selectedDate} onSelect={setSelectedDate} />

        {toast && (
          <View style={styles.toast}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        )}

        {scheduled.length === 0 && unscheduled.length === 0 ? (
          <EmptyState
            icon="🌱"
            title="Nenhum hábito ainda"
            subtitle="Toque no + para adicionar seu primeiro hábito e começar sua jornada"
          />
        ) : (
          <View style={styles.list}>
            {scheduled.map((habit) => (
              <HabitRow
                key={habit.id}
                icon={habit.icon}
                title={habit.title}
                subtitle={DIFFICULTY_META[habit.difficulty].label}
                completed={!!logsByHabit.get(habit.id)?.completed}
                onToggle={() => handleToggle(habit)}
                onPress={() => router.push(`/habit/${habit.id}`)}
              />
            ))}

            {unscheduled.length > 0 && (
              <>
                <SectionLabel text="Sem check-in necessário hoje" />
                {unscheduled.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    icon={habit.icon}
                    title={habit.title}
                    dimmed
                    completed={false}
                    onPress={() => router.push(`/habit/${habit.id}`)}
                  />
                ))}
              </>
            )}
          </View>
        )}
      </ScrollView>

      {isToday && <FAB onPress={() => router.push('/gallery')} />}
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    center: {
      flex: 1,
      backgroundColor: Colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      padding: Spacing.md,
      gap: Spacing.md,
      paddingBottom: Spacing.xxl,
    },
    list: {
      gap: Spacing.sm,
    },
    toast: {
      alignSelf: 'center',
      backgroundColor: Colors.primary,
      borderRadius: 999,
      paddingVertical: Spacing.xs,
      paddingHorizontal: Spacing.md,
    },
    toastText: {
      color: '#fff',
      fontWeight: '700',
    },
  });
}
