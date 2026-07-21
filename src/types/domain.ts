import type { Category, Difficulty, HabitType } from '@/constants/theme';
import { daysBetween, daysInMonth, fromDateKey } from '@/lib/dateUtils';
import type { Tables } from '@/types/database';

export type Frequency =
  | { type: 'daily' }
  | { type: 'weekdays'; days: number[] }
  | { type: 'monthly'; daysOfMonth: number[] }
  | { type: 'interval'; everyNDays: number; anchorDate: string };

export type Habit = Omit<Tables<'habits'>, 'category' | 'habit_type' | 'difficulty' | 'frequency'> & {
  category: Category;
  habit_type: HabitType;
  difficulty: Difficulty;
  frequency: Frequency;
};

export type HabitLog = Tables<'habit_logs'>;

export type HabitTemplate = Omit<Tables<'habit_templates'>, 'category' | 'habit_type' | 'difficulty'> & {
  category: Exclude<Category, 'custom'>;
  habit_type: HabitType;
  difficulty: Difficulty;
};

export type Profile = Tables<'profiles'>;

export type Reward = Tables<'rewards'>;

export function frequencyLabel(frequency: Frequency): string {
  switch (frequency.type) {
    case 'daily':
      return 'Todo dia';
    case 'weekdays':
      return 'Dias específicos';
    case 'monthly':
      return 'Mensal';
    case 'interval':
      return `A cada ${frequency.everyNDays} dias`;
  }
}

export function isHabitScheduledOnDate(habit: Habit, date: Date): boolean {
  const frequency = habit.frequency;
  switch (frequency.type) {
    case 'daily':
      return true;
    case 'weekdays':
      return frequency.days.includes(date.getDay());
    case 'monthly': {
      const day = date.getDate();
      const isLastDayOfMonth = day === daysInMonth(date.getFullYear(), date.getMonth());
      return frequency.daysOfMonth.some((d) => d === day || (isLastDayOfMonth && d > day));
    }
    case 'interval': {
      const anchor = fromDateKey(frequency.anchorDate);
      const diff = daysBetween(anchor, date);
      return diff >= 0 && diff % frequency.everyNDays === 0;
    }
  }
}
