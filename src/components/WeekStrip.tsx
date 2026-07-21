import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';
import { getWeekDays, isSameDay, WEEKDAY_LABELS_PT } from '@/lib/dateUtils';

type Props = {
  selectedDate: Date;
  onSelect: (date: Date) => void;
};

export function WeekStrip({ selectedDate, onSelect }: Props) {
  const styles = useThemedStyles(createStyles);
  const today = new Date();
  const days = getWeekDays(today);

  return (
    <View style={styles.row}>
      {days.map((day) => {
        const selected = isSameDay(day, selectedDate);
        const isToday = isSameDay(day, today);
        return (
          <Pressable key={day.toISOString()} onPress={() => onSelect(day)} style={styles.cell}>
            <Text style={styles.weekday}>{WEEKDAY_LABELS_PT[day.getDay()]}</Text>
            <View style={[styles.dayPill, selected && styles.dayPillSelected]}>
              {isToday && !selected ? (
                <Text style={[styles.dayText, styles.todayText]}>Hoje</Text>
              ) : (
                <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{day.getDate()}</Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    cell: {
      alignItems: 'center',
      gap: Spacing.xs,
      flex: 1,
    },
    weekday: {
      color: Colors.textMuted,
      fontSize: 12,
    },
    dayPill: {
      minWidth: 40,
      height: 36,
      paddingHorizontal: Spacing.xs,
      borderRadius: Radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayPillSelected: {
      backgroundColor: Colors.primary,
    },
    dayText: {
      color: Colors.text,
      fontWeight: '600',
      fontSize: 14,
    },
    dayTextSelected: {
      color: '#fff',
    },
    todayText: {
      color: Colors.primaryLight,
      fontWeight: '700',
      fontSize: 12,
    },
  });
}
