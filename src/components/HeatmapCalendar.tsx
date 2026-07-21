import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Spacing, type ThemeColors } from '@/constants/theme';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { addDays, startOfWeek, toDateKey } from '@/lib/dateUtils';
import { isHabitScheduledOnDate, type Habit, type HabitLog } from '@/types/domain';

const CELL_SIZE = 12;
const CELL_GAP = 3;

function levelFor(scheduledCount: number, completedCount: number): number {
  if (scheduledCount === 0) return -1;
  const ratio = completedCount / scheduledCount;
  if (ratio <= 0) return 0;
  if (ratio < 0.34) return 1;
  if (ratio < 0.67) return 2;
  if (ratio < 1) return 3;
  return 4;
}

type Props = {
  habits: Habit[];
  logs: HabitLog[];
  weeks?: number;
};

export function HeatmapCalendar({ habits, logs, weeks = 26 }: Props) {
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const levelColors = useMemo(
    () => [Colors.card, Colors.primaryDark, Colors.primary, Colors.primaryLight, Colors.accentGold],
    [Colors]
  );

  const days = useMemo(() => {
    const today = new Date();
    const start = startOfWeek(addDays(today, -(weeks * 7 - 1)));
    const completedByDate = new Map<string, number>();
    for (const log of logs) {
      if (!log.completed) continue;
      completedByDate.set(log.date, (completedByDate.get(log.date) ?? 0) + 1);
    }

    const cells: { dateKey: string; level: number }[] = [];
    for (let i = 0; i < weeks * 7; i++) {
      const date = addDays(start, i);
      const dateKey = toDateKey(date);
      if (date > today) {
        cells.push({ dateKey, level: -1 });
        continue;
      }
      const scheduledCount = habits.filter((h) => isHabitScheduledOnDate(h, date)).length;
      const completedCount = completedByDate.get(dateKey) ?? 0;
      cells.push({ dateKey, level: levelFor(scheduledCount, completedCount) });
    }

    const weekColumns: { dateKey: string; level: number }[][] = [];
    for (let w = 0; w < weeks; w++) {
      weekColumns.push(cells.slice(w * 7, w * 7 + 7));
    }
    return weekColumns;
  }, [habits, logs, weeks]);

  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {days.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.column}>
              {week.map((cell) => (
                <View
                  key={cell.dateKey}
                  style={[styles.cell, { backgroundColor: cell.level >= 0 ? levelColors[cell.level] : 'transparent' }]}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.legend}>
        <Text style={styles.legendLabel}>Menos</Text>
        {levelColors.map((color) => (
          <View key={color} style={[styles.legendCell, { backgroundColor: color }]} />
        ))}
        <Text style={styles.legendLabel}>Mais</Text>
      </View>
    </View>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    wrap: {
      gap: Spacing.sm,
    },
    scrollContent: {
      paddingVertical: Spacing.xs,
    },
    grid: {
      flexDirection: 'row',
      gap: CELL_GAP,
    },
    column: {
      gap: CELL_GAP,
    },
    cell: {
      width: CELL_SIZE,
      height: CELL_SIZE,
      borderRadius: 3,
    },
    legend: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      alignSelf: 'flex-end',
    },
    legendLabel: {
      color: Colors.textMuted,
      fontSize: 11,
      marginHorizontal: 4,
    },
    legendCell: {
      width: CELL_SIZE - 2,
      height: CELL_SIZE - 2,
      borderRadius: 3,
    },
  });
}
