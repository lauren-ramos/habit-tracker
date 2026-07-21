import { DIFFICULTY_META, type Difficulty } from '@/constants/theme';
import { addDays, fromDateKey, toDateKey } from '@/lib/dateUtils';
import { isHabitScheduledOnDate, type Habit, type HabitLog, type Profile } from '@/types/domain';

const HP_PENALTY_PER_MISS = 2;
const HP_RECOVERY_ON_LEVEL_UP = 5;

export function rewardForDifficulty(difficulty: Difficulty): { xp: number; gems: number } {
  const meta = DIFFICULTY_META[difficulty];
  return { xp: meta.xp, gems: meta.gems };
}

/** Multiplier applied to XP/gem rewards based on the streak reached by the check-in. */
export function streakMultiplier(streak: number): number {
  if (streak >= 30) return 2;
  if (streak >= 14) return 1.75;
  if (streak >= 7) return 1.5;
  if (streak >= 3) return 1.2;
  return 1;
}

export function rewardWithStreak(difficulty: Difficulty, streak: number): { xp: number; gems: number; multiplier: number } {
  const base = rewardForDifficulty(difficulty);
  const multiplier = streakMultiplier(streak);
  return { xp: Math.round(base.xp * multiplier), gems: Math.round(base.gems * multiplier), multiplier };
}

export function xpToNextForLevel(level: number): number {
  return 20 + (level - 1) * 10;
}

export type LevelState = Pick<Profile, 'level' | 'xp' | 'xp_to_next' | 'hp' | 'max_hp'>;

export function applyXpGain(profile: LevelState, xpGained: number): LevelState {
  let { level, xp, xp_to_next, hp, max_hp } = profile;
  xp += xpGained;
  let leveledUp = false;
  while (xp >= xp_to_next) {
    xp -= xp_to_next;
    level += 1;
    xp_to_next = xpToNextForLevel(level);
    leveledUp = true;
  }
  if (leveledUp) {
    max_hp += 2;
    hp = Math.min(max_hp, hp + HP_RECOVERY_ON_LEVEL_UP);
  }
  return { level, xp, xp_to_next, hp, max_hp };
}

/**
 * Lazily applies HP penalties for scheduled habits missed on days strictly
 * between `profile.last_processed_date` and `todayKey`, so the app doesn't
 * need a server-side scheduled job to keep HP in sync.
 */
export function processMissedDays(
  profile: Pick<Profile, 'hp' | 'max_hp' | 'last_processed_date'>,
  habits: Habit[],
  logsByHabitAndDate: Map<string, HabitLog>,
  todayKey: string
): { hp: number; last_processed_date: string; missedCount: number } {
  let cursor = fromDateKey(profile.last_processed_date);
  let hp = profile.hp;
  let missedCount = 0;

  cursor = addDays(cursor, 1);
  while (toDateKey(cursor) < todayKey) {
    const dateKey = toDateKey(cursor);
    for (const habit of habits) {
      if (habit.is_archived) continue;
      if (!isHabitScheduledOnDate(habit, cursor)) continue;
      const log = logsByHabitAndDate.get(`${habit.id}_${dateKey}`);
      if (!log?.completed) {
        hp = Math.max(0, hp - HP_PENALTY_PER_MISS);
        missedCount += 1;
      }
    }
    cursor = addDays(cursor, 1);
  }

  return { hp, last_processed_date: todayKey, missedCount };
}

/** Counts consecutive scheduled days completed, walking back from today. */
export function computeStreak(habit: Habit, logs: HabitLog[], today: Date): number {
  const completedDates = new Set(logs.filter((l) => l.completed).map((l) => l.date));
  let streak = 0;
  let cursor = today;
  const todayKey = toDateKey(today);
  const todayScheduled = isHabitScheduledOnDate(habit, today);
  const todayDone = completedDates.has(todayKey);

  if (todayScheduled && !todayDone) {
    cursor = addDays(today, -1);
  }

  for (let i = 0; i < 3650; i++) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      const key = toDateKey(cursor);
      if (completedDates.has(key)) {
        streak += 1;
      } else {
        break;
      }
    }
    cursor = addDays(cursor, -1);
  }

  return streak;
}
