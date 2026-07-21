import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PixelButton } from '@/components/PixelButton';
import { PixelCard } from '@/components/PixelCard';
import { ProgressBar } from '@/components/ProgressBar';
import { Radius, Spacing, THEMES, type ThemeColors, type ThemeKey } from '@/constants/theme';
import { useUnlockedAchievements } from '@/hooks/useAchievements';
import { useAuth } from '@/hooks/useAuth';
import { useHabits } from '@/hooks/useHabits';
import { useProfile } from '@/hooks/useProfile';
import { useSetTheme, useThemeColors, useThemeKey, useThemedStyles } from '@/hooks/useTheme';
import { ACHIEVEMENTS } from '@/lib/achievements';

export default function ProfileScreen() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { data: habits } = useHabits();
  const { data: unlockedAchievements } = useUnlockedAchievements();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const themeKey = useThemeKey();
  const setThemeKey = useSetTheme();

  function handleSignOut() {
    Alert.alert('Sair', 'Deseja sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: signOut },
    ]);
  }

  if (isLoading || !profile) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatar}>🧝‍♀️</Text>
        </View>
        <Text style={styles.username}>{profile.username}</Text>
        <Text style={styles.email}>{session?.user.email}</Text>

        <PixelCard style={styles.statsCard}>
          <View style={styles.statsRow}>
            <Stat styles={styles} label="Nível" value={String(profile.level)} />
            <Stat styles={styles} label="HP" value={`${profile.hp}/${profile.max_hp}`} />
            <Stat styles={styles} label="Gemas" value={String(profile.gems)} />
            <Stat styles={styles} label="Hábitos" value={String(habits?.length ?? 0)} />
          </View>
          <ProgressBar label="Experiência" value={profile.xp} max={profile.xp_to_next} />
        </PixelCard>

        <PixelCard style={styles.themeCard}>
          <Text style={styles.themeTitle}>Tema</Text>
          <View style={styles.themeRow}>
            {Object.values(THEMES).map((theme) => {
              const active = theme.key === themeKey;
              return (
                <Pressable
                  key={theme.key}
                  onPress={() => setThemeKey(theme.key as ThemeKey)}
                  style={[styles.themeOption, active && styles.themeOptionActive, { backgroundColor: theme.colors.background }]}>
                  <Text style={styles.themeIcon}>{theme.icon}</Text>
                  <Text style={[styles.themeLabel, { color: theme.colors.text }]} numberOfLines={2}>
                    {theme.label}
                  </Text>
                  <View style={styles.themeSwatchRow}>
                    <View style={[styles.themeSwatch, { backgroundColor: theme.colors.primary }]} />
                    <View style={[styles.themeSwatch, { backgroundColor: theme.colors.accentGold }]} />
                    <View style={[styles.themeSwatch, { backgroundColor: theme.colors.success }]} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </PixelCard>

        <PixelButton
          label={`🏆 Conquistas (${unlockedAchievements?.length ?? 0}/${ACHIEVEMENTS.length})`}
          variant="secondary"
          onPress={() => router.push('/achievements')}
        />

        <PixelButton label="Sair da conta" variant="secondary" onPress={handleSignOut} />
      </View>
    </SafeAreaView>
  );
}

function Stat({ styles, label, value }: { styles: ReturnType<typeof createStyles>; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
      flex: 1,
      padding: Spacing.md,
      gap: Spacing.md,
      alignItems: 'center',
    },
    avatarWrap: {
      width: 96,
      height: 96,
      borderRadius: 24,
      backgroundColor: Colors.backgroundElevated,
      borderWidth: 2,
      borderColor: Colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: Spacing.lg,
    },
    avatar: {
      fontSize: 48,
    },
    username: {
      color: Colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
    email: {
      color: Colors.textMuted,
      fontSize: 13,
    },
    statsCard: {
      width: '100%',
      gap: Spacing.md,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    stat: {
      alignItems: 'center',
      gap: 2,
    },
    statValue: {
      color: Colors.text,
      fontSize: 18,
      fontWeight: '700',
    },
    statLabel: {
      color: Colors.textMuted,
      fontSize: 11,
    },
    themeCard: {
      width: '100%',
      gap: Spacing.sm,
    },
    themeTitle: {
      color: Colors.text,
      fontSize: 15,
      fontWeight: '700',
    },
    themeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    themeOption: {
      width: '31%',
      alignItems: 'center',
      gap: 4,
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.xs,
      borderRadius: Radius.md,
      borderWidth: 2,
      borderColor: Colors.cardBorder,
    },
    themeOptionActive: {
      borderColor: Colors.primary,
    },
    themeIcon: {
      fontSize: 22,
    },
    themeLabel: {
      fontSize: 10,
      fontWeight: '600',
      textAlign: 'center',
    },
    themeSwatchRow: {
      flexDirection: 'row',
      gap: 3,
      marginTop: 2,
    },
    themeSwatch: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
  });
}
