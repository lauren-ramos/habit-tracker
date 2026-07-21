import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PixelButton } from '@/components/PixelButton';
import { PixelCard } from '@/components/PixelCard';
import {
  CATEGORY_META,
  DIFFICULTY_META,
  HABIT_TYPE_META,
  Radius,
  Spacing,
  type Category,
  type Difficulty,
  type HabitType,
  type ThemeColors,
} from '@/constants/theme';
import type { HabitFormInput } from '@/hooks/useHabits';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';
import { toDateKey, WEEKDAY_LABELS_PT } from '@/lib/dateUtils';
import type { Frequency } from '@/types/domain';

const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

type Props = {
  initial?: Partial<HabitFormInput>;
  submitLabel: string;
  onSubmit: (values: HabitFormInput) => Promise<void>;
  onDelete?: () => void;
};

export function HabitForm({ initial, submitLabel, onSubmit, onDelete }: Props) {
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [why, setWhy] = useState(initial?.why ?? '');
  const [icon, setIcon] = useState(initial?.icon ?? '⭐');
  const [category, setCategory] = useState<Category>(initial?.category ?? 'custom');
  const [habitType, setHabitType] = useState<HabitType>(initial?.habit_type ?? 'strength');
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? { type: 'daily' });
  const [dailyCheckins, setDailyCheckins] = useState(initial?.daily_checkins ?? 1);
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'easy');
  const [reminderTime, setReminderTime] = useState(initial?.reminder_time ?? '');
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function toggleWeekday(day: number) {
    setFrequency((prev) => {
      if (prev.type !== 'weekdays') return { type: 'weekdays', days: [day] };
      const has = prev.days.includes(day);
      const days = has ? prev.days.filter((d) => d !== day) : [...prev.days, day];
      return days.length === 0 ? { type: 'daily' } : { type: 'weekdays', days };
    });
  }

  function toggleMonthDay(day: number) {
    setFrequency((prev) => {
      const days = prev.type === 'monthly' ? prev.daysOfMonth : [];
      const has = days.includes(day);
      const daysOfMonth = has ? days.filter((d) => d !== day) : [...days, day];
      return daysOfMonth.length === 0 ? { type: 'daily' } : { type: 'monthly', daysOfMonth };
    });
  }

  function setIntervalDays(everyNDays: number) {
    setFrequency((prev) =>
      prev.type === 'interval' ? { ...prev, everyNDays } : { type: 'interval', everyNDays, anchorDate: toDateKey(new Date()) }
    );
  }

  function addTag() {
    const value = tagInput.trim().toLowerCase();
    if (!value || tags.includes(value)) {
      setTagInput('');
      return;
    }
    setTags((prev) => [...prev, value]);
    setTagInput('');
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
  }

  async function handleSubmit() {
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        why: why.trim() || null,
        icon,
        category,
        habit_type: habitType,
        frequency,
        completion_criteria: 'forever',
        completion_target: null,
        daily_checkins: dailyCheckins,
        difficulty,
        reminder_time: reminderTime.trim() || null,
        color: null,
        tags,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <PixelCard style={styles.section}>
        <Text style={styles.label}>Descreva seu hábito</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Beber água"
          placeholderTextColor={Colors.textMuted}
          value={title}
          onChangeText={setTitle}
        />
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Por que você quer fazer isso?</Text>
        <TextInput
          style={styles.input}
          placeholder="Opcional: seu motivo ou incentivo"
          placeholderTextColor={Colors.textMuted}
          value={why ?? ''}
          onChangeText={setWhy}
          multiline
        />
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Ícone</Text>
        <TextInput style={styles.iconInput} value={icon} onChangeText={(t) => setIcon(t.slice(-2) || '⭐')} />
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Categoria</Text>
        <View style={styles.chipRow}>
          {(Object.keys(CATEGORY_META) as Category[]).map((key) => (
            <Chip
              key={key}
              styles={styles}
              label={`${CATEGORY_META[key].icon} ${CATEGORY_META[key].label}`}
              selected={category === key}
              onPress={() => setCategory(key)}
            />
          ))}
        </View>
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Escolha um tipo de hábito</Text>
        <View style={styles.chipRow}>
          {(Object.keys(HABIT_TYPE_META) as HabitType[]).map((key) => (
            <Chip
              key={key}
              styles={styles}
              label={`${HABIT_TYPE_META[key].icon} ${HABIT_TYPE_META[key].label}`}
              selected={habitType === key}
              onPress={() => setHabitType(key)}
            />
          ))}
        </View>
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Frequência</Text>
        <View style={styles.chipRow}>
          <Chip
            styles={styles}
            label="Todo dia"
            selected={frequency.type === 'daily'}
            onPress={() => setFrequency({ type: 'daily' })}
          />
        </View>
        <Text style={styles.subLabel}>Dias da semana</Text>
        <View style={styles.chipRow}>
          {WEEKDAY_LABELS_PT.map((label, index) => (
            <Chip
              key={label}
              styles={styles}
              label={label}
              selected={frequency.type === 'weekdays' && frequency.days.includes(index)}
              onPress={() => toggleWeekday(index)}
            />
          ))}
        </View>
        <Text style={styles.subLabel}>Dias do mês</Text>
        <View style={styles.chipRow}>
          {MONTH_DAYS.map((day) => (
            <Chip
              key={day}
              styles={styles}
              label={String(day)}
              selected={frequency.type === 'monthly' && frequency.daysOfMonth.includes(day)}
              onPress={() => toggleMonthDay(day)}
            />
          ))}
        </View>
        <Text style={styles.subLabel}>Intervalo personalizado</Text>
        <View style={styles.chipRow}>
          <Chip
            styles={styles}
            label={`A cada ${frequency.type === 'interval' ? frequency.everyNDays : 3} dias`}
            selected={frequency.type === 'interval'}
            onPress={() => setIntervalDays(frequency.type === 'interval' ? frequency.everyNDays : 3)}
          />
          {frequency.type === 'interval' && (
            <Stepper styles={styles} value={frequency.everyNDays} onChange={setIntervalDays} min={2} max={90} />
          )}
        </View>
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Tags</Text>
        <View style={styles.chipRow}>
          {tags.map((tag) => (
            <Chip key={tag} styles={styles} label={`#${tag} ✕`} selected onPress={() => removeTag(tag)} />
          ))}
        </View>
        <View style={styles.tagInputRow}>
          <TextInput
            style={[styles.input, styles.tagInput]}
            placeholder="Adicionar tag"
            placeholderTextColor={Colors.textMuted}
            value={tagInput}
            onChangeText={setTagInput}
            onSubmitEditing={addTag}
            returnKeyType="done"
          />
          <Pressable onPress={addTag} style={styles.tagAddButton}>
            <Text style={styles.tagAddText}>+</Text>
          </Pressable>
        </View>
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Check-ins diários</Text>
        <Stepper styles={styles} value={dailyCheckins} onChange={setDailyCheckins} min={1} max={10} />
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Dificuldade</Text>
        <View style={styles.chipRow}>
          {(Object.keys(DIFFICULTY_META) as Difficulty[]).map((key) => (
            <Chip
              key={key}
              styles={styles}
              label={`${DIFFICULTY_META[key].label} (+${DIFFICULTY_META[key].xp} XP)`}
              selected={difficulty === key}
              onPress={() => setDifficulty(key)}
            />
          ))}
        </View>
      </PixelCard>

      <PixelCard style={styles.section}>
        <Text style={styles.label}>Lembrete (opcional, HH:MM)</Text>
        <TextInput
          style={styles.input}
          placeholder="21:30"
          placeholderTextColor={Colors.textMuted}
          value={reminderTime ?? ''}
          onChangeText={setReminderTime}
          keyboardType="numbers-and-punctuation"
        />
      </PixelCard>

      <PixelButton label={submitLabel} onPress={handleSubmit} loading={submitting} disabled={!title.trim()} />
      {onDelete && <PixelButton label="Excluir hábito" variant="ghost" onPress={onDelete} />}
    </ScrollView>
  );
}

type FormStyles = ReturnType<typeof createStyles>;

function Chip({
  styles,
  label,
  selected,
  onPress,
}: {
  styles: FormStyles;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function Stepper({
  styles,
  value,
  onChange,
  min,
  max,
}: {
  styles: FormStyles;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={() => onChange(Math.max(min, value - 1))} style={styles.stepperButton}>
        <Text style={styles.stepperText}>-</Text>
      </Pressable>
      <Text style={styles.stepperValue}>{value}</Text>
      <Pressable onPress={() => onChange(Math.min(max, value + 1))} style={styles.stepperButton}>
        <Text style={styles.stepperText}>+</Text>
      </Pressable>
    </View>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  section: {
    gap: Spacing.sm,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  subLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
  tagInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  tagInput: {
    flex: 1,
  },
  tagAddButton: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagAddText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  input: {
    color: Colors.text,
    fontSize: 15,
    paddingVertical: Spacing.xs,
  },
  iconInput: {
    color: Colors.text,
    fontSize: 28,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  chip: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.backgroundElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#fff',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  stepperValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  });
}
