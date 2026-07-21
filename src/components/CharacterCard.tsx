import { StyleSheet, Text, View } from 'react-native';

import { PixelCard } from '@/components/PixelCard';
import { ProgressBar } from '@/components/ProgressBar';
import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

const AVATARS: Record<string, string> = {
  girl_1: '🧝‍♀️',
  boy_1: '🧑‍🎤',
  cat_1: '🐱',
  robot_1: '🤖',
};

type Props = {
  avatarKey: string;
  xp: number;
  xpToNext: number;
  completed: number;
  total: number;
};

export function CharacterCard({ avatarKey, xp, xpToNext, completed, total }: Props) {
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  return (
    <PixelCard style={styles.card}>
      <View style={styles.avatarWrap}>
        <Text style={styles.avatar}>{AVATARS[avatarKey] ?? '🧙'}</Text>
      </View>
      <View style={styles.bars}>
        <ProgressBar label="Experiência" value={xp} max={xpToNext} color={Colors.primary} />
        <ProgressBar label="Conclusão" value={completed} max={Math.max(total, 1)} color={Colors.success} />
      </View>
    </PixelCard>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    avatarWrap: {
      width: 84,
      height: 84,
      borderRadius: Radius.lg,
      backgroundColor: Colors.backgroundElevated,
      borderWidth: 2,
      borderColor: Colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatar: {
      fontSize: 40,
    },
    bars: {
      flex: 1,
      gap: Spacing.sm,
    },
  });
}
