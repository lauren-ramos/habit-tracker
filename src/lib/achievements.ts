import { fromDateKey } from '@/lib/dateUtils';
import { computeStreak } from '@/lib/gamification';
import { isHabitScheduledOnDate, type Habit, type HabitLog } from '@/types/domain';

export type AchievementContext = {
  habits: Habit[];
  completedLogs: HabitLog[];
  level: number;
};

export type AchievementDef = {
  key: string;
  title: string;
  description: string;
  icon: string;
  gemsReward: number;
  evaluate: (ctx: AchievementContext) => boolean;
};

function maxCurrentStreak(ctx: AchievementContext): number {
  const today = new Date();
  let max = 0;
  for (const habit of ctx.habits) {
    const logs = ctx.completedLogs.filter((l) => l.habit_id === habit.id);
    max = Math.max(max, computeStreak(habit, logs, today));
  }
  return max;
}

function hasPerfectDay(ctx: AchievementContext): boolean {
  const dates = new Set(ctx.completedLogs.map((l) => l.date));
  for (const dateKey of dates) {
    const date = fromDateKey(dateKey);
    const scheduledCount = ctx.habits.filter((h) => isHabitScheduledOnDate(h, date)).length;
    if (scheduledCount === 0) continue;
    const completedCount = ctx.completedLogs.filter((l) => l.date === dateKey).length;
    if (completedCount >= scheduledCount) return true;
  }
  return false;
}

function categoriesCovered(ctx: AchievementContext): number {
  const habitById = new Map(ctx.habits.map((h) => [h.id, h]));
  const categories = new Set(
    ctx.completedLogs.map((l) => habitById.get(l.habit_id)?.category).filter((c): c is NonNullable<typeof c> => !!c && c !== 'custom')
  );
  return categories.size;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    key: 'first_step',
    title: 'Primeiro Passo',
    description: 'Complete seu primeiro check-in',
    icon: '🌱',
    gemsReward: 5,
    evaluate: (ctx) => ctx.completedLogs.length >= 1,
  },
  {
    key: 'streak_3',
    title: 'Aquecendo',
    description: 'Alcance uma sequência de 3 dias',
    icon: '🔥',
    gemsReward: 5,
    evaluate: (ctx) => maxCurrentStreak(ctx) >= 3,
  },
  {
    key: 'streak_7',
    title: 'Uma Semana Forte',
    description: 'Alcance uma sequência de 7 dias',
    icon: '🔥',
    gemsReward: 15,
    evaluate: (ctx) => maxCurrentStreak(ctx) >= 7,
  },
  {
    key: 'streak_14',
    title: 'Duas Semanas',
    description: 'Alcance uma sequência de 14 dias',
    icon: '🔥',
    gemsReward: 25,
    evaluate: (ctx) => maxCurrentStreak(ctx) >= 14,
  },
  {
    key: 'streak_30',
    title: 'Um Mês de Fogo',
    description: 'Alcance uma sequência de 30 dias',
    icon: '🔥',
    gemsReward: 50,
    evaluate: (ctx) => maxCurrentStreak(ctx) >= 30,
  },
  {
    key: 'streak_100',
    title: 'Lenda da Sequência',
    description: 'Alcance uma sequência de 100 dias',
    icon: '👑',
    gemsReward: 150,
    evaluate: (ctx) => maxCurrentStreak(ctx) >= 100,
  },
  {
    key: 'completions_10',
    title: 'Começando a Rotina',
    description: 'Complete 10 check-ins no total',
    icon: '✅',
    gemsReward: 10,
    evaluate: (ctx) => ctx.completedLogs.length >= 10,
  },
  {
    key: 'completions_50',
    title: 'Consistência',
    description: 'Complete 50 check-ins no total',
    icon: '✅',
    gemsReward: 30,
    evaluate: (ctx) => ctx.completedLogs.length >= 50,
  },
  {
    key: 'completions_100',
    title: 'Centena',
    description: 'Complete 100 check-ins no total',
    icon: '💯',
    gemsReward: 60,
    evaluate: (ctx) => ctx.completedLogs.length >= 100,
  },
  {
    key: 'completions_500',
    title: 'Mestre dos Hábitos',
    description: 'Complete 500 check-ins no total',
    icon: '💯',
    gemsReward: 200,
    evaluate: (ctx) => ctx.completedLogs.length >= 500,
  },
  {
    key: 'collector_5',
    title: 'Construindo a Rotina',
    description: 'Crie 5 hábitos',
    icon: '📋',
    gemsReward: 10,
    evaluate: (ctx) => ctx.habits.length >= 5,
  },
  {
    key: 'collector_10',
    title: 'Colecionador de Hábitos',
    description: 'Crie 10 hábitos',
    icon: '📋',
    gemsReward: 20,
    evaluate: (ctx) => ctx.habits.length >= 10,
  },
  {
    key: 'level_5',
    title: 'Nível 5',
    description: 'Alcance o nível 5',
    icon: '⭐',
    gemsReward: 20,
    evaluate: (ctx) => ctx.level >= 5,
  },
  {
    key: 'level_10',
    title: 'Nível 10',
    description: 'Alcance o nível 10',
    icon: '⭐',
    gemsReward: 40,
    evaluate: (ctx) => ctx.level >= 10,
  },
  {
    key: 'level_20',
    title: 'Nível 20',
    description: 'Alcance o nível 20',
    icon: '🌟',
    gemsReward: 80,
    evaluate: (ctx) => ctx.level >= 20,
  },
  {
    key: 'all_rounder',
    title: 'Completo',
    description: 'Complete hábitos de vida, saúde, esportes e mente',
    icon: '🧩',
    gemsReward: 25,
    evaluate: (ctx) => categoriesCovered(ctx) >= 4,
  },
  {
    key: 'perfect_day',
    title: 'Dia Perfeito',
    description: 'Complete todos os hábitos agendados em um mesmo dia',
    icon: '🏆',
    gemsReward: 25,
    evaluate: hasPerfectDay,
  },
];
