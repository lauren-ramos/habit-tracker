import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PixelCard } from '@/components/PixelCard';
import { Spacing, type ThemeColors } from '@/constants/theme';
import { useUnlockedAchievements } from '@/hooks/useAchievements';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { ACHIEVEMENTS } from '@/lib/achievements';

export default function AchievementsScreen() {
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { data: unlocked, isLoading } = useUnlockedAchievements();
  const unlockedKeys = new Set((unlocked ?? []).map((a) => a.achievement_key));

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Text style={styles.title}>Conquistas</Text>
      <Text style={styles.subtitle}>
        {unlockedKeys.size}/{ACHIEVEMENTS.length} desbloqueadas
      </Text>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {ACHIEVEMENTS.map((def) => {
            const isUnlocked = unlockedKeys.has(def.key);
            return (
              <PixelCard key={def.key} style={[styles.row, !isUnlocked && styles.rowLocked]}>
                <Text style={[styles.icon, !isUnlocked && styles.iconLocked]}>{def.icon}</Text>
                <View style={styles.texts}>
                  <Text style={[styles.name, !isUnlocked && styles.textMuted]}>{def.title}</Text>
                  <Text style={styles.description}>{def.description}</Text>
                </View>
                <Text style={[styles.reward, !isUnlocked && styles.textMuted]}>+{def.gemsReward} 💎</Text>
              </PixelCard>
            );
          })}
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
      paddingTop: Spacing.sm,
    },
    subtitle: {
      color: Colors.textMuted,
      fontSize: 13,
      paddingHorizontal: Spacing.md,
      paddingBottom: Spacing.sm,
    },
    loading: {
      marginTop: Spacing.xl,
    },
    list: {
      padding: Spacing.md,
      gap: Spacing.sm,
      paddingBottom: Spacing.xxl,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    rowLocked: {
      opacity: 0.55,
    },
    icon: {
      fontSize: 26,
    },
    iconLocked: {
      opacity: 0.5,
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    name: {
      color: Colors.text,
      fontSize: 15,
      fontWeight: '700',
    },
    description: {
      color: Colors.textMuted,
      fontSize: 12,
    },
    reward: {
      color: Colors.accentGold,
      fontWeight: '700',
      fontSize: 13,
    },
    textMuted: {
      color: Colors.textMuted,
    },
  });
}
