import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PixelCard } from '@/components/PixelCard';
import { HABIT_TYPE_META, Radius, Spacing, type ThemeColors } from '@/constants/theme';
import {
  todayKey,
  useAddSubtask,
  useDeleteSubtask,
  useHabit,
  useHabitLogsForHabit,
  useHabitSubtasks,
  useToggleSubtaskForDate,
  useUpdateLogNote,
  useUploadLogPhoto,
} from '@/hooks/useHabits';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { computeStreak } from '@/lib/gamification';

const ENCOURAGEMENTS = [
  'Continue assim, você está construindo algo grande!',
  'Todo dia conta. Sua próxima vitória está a um check-in de distância!',
  'Streaks se constroem um dia de cada vez. Vamos lá!',
];

export default function HabitDetailScreen() {
  const router = useRouter();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: habit, isLoading: habitLoading } = useHabit(id);
  const { data: logs, isLoading: logsLoading } = useHabitLogsForHabit(id);
  const { data: subtasks } = useHabitSubtasks(id);
  const addSubtask = useAddSubtask(id ?? '');
  const deleteSubtask = useDeleteSubtask(id ?? '');
  const toggleSubtask = useToggleSubtaskForDate(id ?? '');
  const updateNote = useUpdateLogNote(id ?? '');
  const uploadPhoto = useUploadLogPhoto(id ?? '');

  const [subtaskInput, setSubtaskInput] = useState('');

  const todayLog = useMemo(() => logs?.find((l) => l.date === todayKey()), [logs]);

  const [loadedNote, setLoadedNote] = useState<string | undefined>(undefined);
  const [noteDraft, setNoteDraft] = useState('');
  if (logs && loadedNote === undefined) {
    setLoadedNote(todayLog?.note ?? '');
    setNoteDraft(todayLog?.note ?? '');
  }

  const streak = useMemo(() => {
    if (!habit || !logs) return 0;
    return computeStreak(habit, logs, new Date());
  }, [habit, logs]);

  async function pickPhoto(source: 'library' | 'camera') {
    const permission =
      source === 'library'
        ? await ImagePicker.requestMediaLibraryPermissionsAsync()
        : await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result =
      source === 'library'
        ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 })
        : await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });

    if (result.canceled || !result.assets[0]) return;
    await uploadPhoto.mutateAsync({ dateKey: todayKey(), uri: result.assets[0].uri });
  }

  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    for (const log of logs ?? []) {
      if (log.completed) {
        marks[log.date] = { selected: true, selectedColor: Colors.primary };
      }
    }
    return marks;
  }, [logs, Colors]);

  if (habitLoading || logsLoading || !habit) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </SafeAreaView>
    );
  }

  const typeMeta = HABIT_TYPE_META[habit.habit_type];
  const typeColor = Colors[typeMeta.colorKey];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.icon}>{habit.icon}</Text>
          <Text style={styles.title}>{habit.title}</Text>
          {habit.why ? <Text style={styles.why}>{habit.why}</Text> : null}
          <View style={[styles.typeBadge, { borderColor: typeColor }]}>
            <Text style={[styles.typeText, { color: typeColor }]}>
              {typeMeta.icon} {typeMeta.label}
            </Text>
          </View>
        </View>

        <View style={styles.streakBlock}>
          <Text style={styles.streakNumber}>{streak}</Text>
          <Text style={styles.streakLabel}>dias de streak</Text>
        </View>

        <PixelCard style={styles.encourageCard}>
          <Text style={styles.mascot}>🐔</Text>
          <Text style={styles.encourageText}>
            {streak === 0 ? 'Faça hoje o seu Dia 1. Vamos começar!' : ENCOURAGEMENTS[streak % ENCOURAGEMENTS.length]}
          </Text>
        </PixelCard>

        <PixelCard style={styles.section}>
          <Text style={styles.sectionTitle}>Checklist de hoje</Text>
          {(subtasks ?? []).map((subtask) => {
            const done = todayLog?.subtasks_done.includes(subtask.id) ?? false;
            return (
              <View key={subtask.id} style={styles.subtaskRow}>
                <Pressable
                  style={styles.subtaskCheck}
                  onPress={() => toggleSubtask.mutate({ dateKey: todayKey(), subtaskId: subtask.id })}>
                  <Text style={styles.subtaskCheckText}>{done ? '✅' : '⬜'}</Text>
                </Pressable>
                <Text style={[styles.subtaskTitle, done && styles.subtaskTitleDone]}>{subtask.title}</Text>
                <Pressable onPress={() => deleteSubtask.mutate(subtask.id)}>
                  <Text style={styles.subtaskDelete}>✕</Text>
                </Pressable>
              </View>
            );
          })}
          <View style={styles.subtaskInputRow}>
            <TextInput
              style={styles.subtaskInput}
              placeholder="Adicionar subtarefa"
              placeholderTextColor={Colors.textMuted}
              value={subtaskInput}
              onChangeText={setSubtaskInput}
              onSubmitEditing={() => {
                if (subtaskInput.trim()) {
                  addSubtask.mutate(subtaskInput.trim());
                  setSubtaskInput('');
                }
              }}
              returnKeyType="done"
            />
          </View>
        </PixelCard>

        <PixelCard style={styles.section}>
          <Text style={styles.sectionTitle}>Nota de hoje</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Como foi hoje?"
            placeholderTextColor={Colors.textMuted}
            value={noteDraft}
            onChangeText={setNoteDraft}
            onBlur={() => updateNote.mutate({ dateKey: todayKey(), note: noteDraft })}
            multiline
          />
        </PixelCard>

        <PixelCard style={styles.section}>
          <Text style={styles.sectionTitle}>Foto de hoje</Text>
          {todayLog?.photo_url && <Image source={{ uri: todayLog.photo_url }} style={styles.photo} contentFit="cover" />}
          <View style={styles.photoButtons}>
            <Pressable style={styles.photoButton} onPress={() => pickPhoto('library')} disabled={uploadPhoto.isPending}>
              <Text style={styles.photoButtonText}>🖼️ Galeria</Text>
            </Pressable>
            <Pressable style={styles.photoButton} onPress={() => pickPhoto('camera')} disabled={uploadPhoto.isPending}>
              <Text style={styles.photoButtonText}>📷 Câmera</Text>
            </Pressable>
          </View>
          {uploadPhoto.isPending && <ActivityIndicator color={Colors.primary} />}
        </PixelCard>

        <Text style={styles.calendarTitle}>Calendário de streak</Text>
        <Calendar
          markedDates={markedDates}
          theme={{
            calendarBackground: Colors.card,
            dayTextColor: Colors.text,
            monthTextColor: Colors.text,
            textDisabledColor: Colors.textMuted,
            arrowColor: Colors.primaryLight,
            todayTextColor: Colors.primaryLight,
            selectedDayBackgroundColor: Colors.primary,
            textSectionTitleColor: Colors.textSecondary,
          }}
          style={styles.calendar}
        />

        <Pressable onPress={() => router.push(`/habit/edit/${habit.id}`)} style={styles.editButton}>
          <Text style={styles.editText}>Editar hábito</Text>
        </Pressable>
      </ScrollView>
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
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  why: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
  typeBadge: {
    marginTop: Spacing.xs,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  streakBlock: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  streakNumber: {
    color: Colors.accentGold,
    fontSize: 56,
    fontWeight: '800',
  },
  streakLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  encourageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primary,
  },
  mascot: {
    fontSize: 32,
  },
  encourageText: {
    flex: 1,
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  calendarTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  subtaskCheck: {
    padding: 2,
  },
  subtaskCheckText: {
    fontSize: 18,
  },
  subtaskTitle: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
  },
  subtaskTitleDone: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  subtaskDelete: {
    color: Colors.textMuted,
    fontSize: 14,
    paddingHorizontal: Spacing.xs,
  },
  subtaskInputRow: {
    marginTop: Spacing.xs,
  },
  subtaskInput: {
    color: Colors.text,
    fontSize: 14,
    paddingVertical: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  noteInput: {
    color: Colors.text,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  photo: {
    width: '100%',
    height: 180,
    borderRadius: Radius.sm,
    backgroundColor: Colors.backgroundElevated,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  photoButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    backgroundColor: Colors.backgroundElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  photoButtonText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  calendar: {
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
  },
  editButton: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  editText: {
    color: Colors.primaryLight,
    fontWeight: '700',
  },
  });
}
