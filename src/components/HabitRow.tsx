import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemedStyles } from '@/hooks/useTheme';

type Props = {
  icon: string;
  title: string;
  subtitle?: string;
  completed: boolean;
  dimmed?: boolean;
  onToggle?: () => void;
  onPress?: () => void;
};

export function HabitRow({ icon, title, subtitle, completed, dimmed, onToggle, onPress }: Props) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} style={[styles.row, dimmed && styles.dimmed]}>
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {onToggle && (
        <Pressable onPress={onToggle} hitSlop={12} style={[styles.checkbox, completed && styles.checkboxChecked]}>
          {completed && <Text style={styles.checkmark}>✓</Text>}
        </Pressable>
      )}
    </Pressable>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      backgroundColor: Colors.card,
      borderRadius: Radius.md,
      borderWidth: 2,
      borderColor: Colors.cardBorder,
      padding: Spacing.md,
    },
    dimmed: {
      opacity: 0.55,
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: Radius.sm,
      backgroundColor: Colors.backgroundElevated,
      alignItems: 'center',
      justifyContent: 'center',
    },
    icon: {
      fontSize: 22,
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: Colors.text,
      fontSize: 16,
      fontWeight: '600',
    },
    subtitle: {
      color: Colors.textMuted,
      fontSize: 12,
    },
    checkbox: {
      width: 28,
      height: 28,
      borderRadius: Radius.sm,
      borderWidth: 2,
      borderColor: Colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxChecked: {
      backgroundColor: Colors.success,
      borderColor: Colors.success,
    },
    checkmark: {
      color: '#0b1a10',
      fontWeight: '900',
    },
  });
}
