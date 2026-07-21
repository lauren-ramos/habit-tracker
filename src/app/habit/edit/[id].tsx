import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitForm } from '@/components/HabitForm';
import type { ThemeColors } from '@/constants/theme';
import { useArchiveHabit, useHabit, useUpdateHabit, type HabitFormInput } from '@/hooks/useHabits';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

export default function EditHabitScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: habit, isLoading } = useHabit(id);
  const updateHabit = useUpdateHabit();
  const archiveHabit = useArchiveHabit();

  async function handleSubmit(values: HabitFormInput) {
    await updateHabit.mutateAsync({ id: id!, input: values });
    router.back();
  }

  function handleDelete() {
    Alert.alert('Excluir hábito', 'Tem certeza que deseja excluir este hábito?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await archiveHabit.mutateAsync(id!);
          router.back();
        },
      },
    ]);
  }

  if (isLoading || !habit) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <HabitForm initial={habit} submitLabel="Salvar alterações" onSubmit={handleSubmit} onDelete={handleDelete} />
    </SafeAreaView>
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
  });
}
