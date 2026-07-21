import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitForm } from '@/components/HabitForm';
import type { ThemeColors } from '@/constants/theme';
import { useCreateHabit, type HabitFormInput } from '@/hooks/useHabits';
import { useThemedStyles } from '@/hooks/useTheme';

export default function NewHabitScreen() {
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const createHabit = useCreateHabit();

  async function handleSubmit(values: HabitFormInput) {
    await createHabit.mutateAsync(values);
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <HabitForm submitLabel="Criar hábito" onSubmit={handleSubmit} />
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
  });
}
