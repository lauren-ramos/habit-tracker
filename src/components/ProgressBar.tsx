import { StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

type Props = {
  label?: string;
  value: number;
  max: number;
  color?: string;
  showFraction?: boolean;
};

export function ProgressBar({ label, value, max, color, showFraction = true }: Props) {
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const barColor = color ?? Colors.primary;
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View style={styles.container}>
      {(label || showFraction) && (
        <View style={styles.header}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {showFraction && (
            <Text style={styles.fraction}>
              {value} / {max}
            </Text>
          )}
        </View>
      )}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      gap: Spacing.xs,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    label: {
      color: Colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    fraction: {
      color: Colors.textSecondary,
      fontSize: 13,
    },
    track: {
      height: 12,
      borderRadius: Radius.pill,
      backgroundColor: Colors.backgroundElevated,
      borderWidth: 1,
      borderColor: Colors.border,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: Radius.pill,
    },
  });
}
