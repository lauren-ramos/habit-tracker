import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { HeatmapCalendar } from '@/components/HeatmapCalendar';
import { PixelCard } from '@/components/PixelCard';
import { Spacing, type ThemeColors } from '@/constants/theme';
import { useHabitLogsInRange, useHabits } from '@/hooks/useHabits';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { computeStreak } from '@/lib/gamification';
import { addDays, toDateKey } from '@/lib/dateUtils';

export default function ProgressScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { data: habits, isLoading: habitsLoading } = useHabits();

  const today = useMemo(() => new Date(), []);
  const fromKey = toDateKey(addDays(today, -365));
  const toKey = toDateKey(today);
  const { data: logs, isLoading: logsLoading } = useHabitLogsInRange(fromKey, toKey);

  const streaks = useMemo(() => {
    if (!habits || !logs) return [];
    return habits
      .map((habit) => ({
        habit,
        streak: computeStreak(
          habit,
          logs.filter((l) => l.habit_id === habit.id),
          today
        ),
      }))
      .sort((a, b) => b.streak - a.streak);
  }, [habits, logs, today]);

  const isLoading = habitsLoading || logsLoading;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>Progresso</Text>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {habits && habits.length > 0 && (
            <PixelCard style={styles.heatmapCard}>
              <Text style={styles.heatmapTitle}>Últimos 6 meses</Text>
              <HeatmapCalendar habits={habits} logs={logs ?? []} />
            </PixelCard>
          )}

          {streaks.length === 0 ? (
            <EmptyState icon="🔥" title="Sem hábitos ainda" subtitle="Adicione hábitos para começar a acumular streaks" />
          ) : (
            streaks.map(({ habit, streak }) => (
              <Pressable key={habit.id} onPress={() => router.push(`/habit/${habit.id}`)}>
                <PixelCard style={styles.row}>
                  <Text style={styles.icon}>{habit.icon}</Text>
                  <View style={styles.texts}>
                    <Text style={styles.habitTitle}>{habit.title}</Text>
                    <Text style={styles.habitSubtitle}>Toque para ver o calendário</Text>
                  </View>
                  <View style={styles.streakBadge}>
                    <Text style={styles.streakFire}>🔥</Text>
                    <Text style={styles.streakNumber}>{streak}</Text>
                  </View>
                </PixelCard>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    title: {
      color: Colors.text,
      fontSize: 20,
      fontWeight: '700',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    loading: {
      marginTop: Spacing.xl,
    },
    content: {
      padding: Spacing.md,
      gap: Spacing.sm,
      paddingBottom: Spacing.xxl,
    },
    heatmapCard: {
      gap: Spacing.sm,
      marginBottom: Spacing.xs,
    },
    heatmapTitle: {
      color: Colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    icon: {
      fontSize: 26,
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    habitTitle: {
      color: Colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    habitSubtitle: {
      color: Colors.textMuted,
      fontSize: 12,
    },
    streakBadge: {
      alignItems: 'center',
    },
    streakFire: {
      fontSize: 18,
    },
    streakNumber: {
      color: Colors.accentGold,
      fontWeight: '700',
      fontSize: 15,
    },
  });
}
