import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { FAB } from '@/components/FAB';
import { HabitRow } from '@/components/HabitRow';
import { PixelButton } from '@/components/PixelButton';
import { CATEGORY_META, Spacing, type ThemeColors } from '@/constants/theme';
import { useHabits } from '@/hooks/useHabits';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { frequencyLabel } from '@/types/domain';

export default function HabitsScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { data: habits, isLoading } = useHabits();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Meus hábitos</Text>
        <PixelButton label="Galeria" variant="secondary" onPress={() => router.push('/gallery')} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {!habits || habits.length === 0 ? (
            <EmptyState
              icon="⚔️"
              title="Nenhum hábito criado"
              subtitle="Explore a galeria ou crie um hábito personalizado"
            />
          ) : (
            habits.map((habit) => (
              <HabitRow
                key={habit.id}
                icon={habit.icon}
                title={habit.title}
                subtitle={`${CATEGORY_META[habit.category].label} · ${frequencyLabel(habit.frequency)}`}
                completed={false}
                onPress={() => router.push(`/habit/edit/${habit.id}`)}
              />
            ))
          )}
        </ScrollView>
      )}

      <FAB onPress={() => router.push('/habit/new')} />
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    title: {
      color: Colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
    loading: {
      marginTop: Spacing.xl,
    },
    content: {
      padding: Spacing.md,
      gap: Spacing.sm,
      paddingBottom: Spacing.xxl,
    },
  });
}
