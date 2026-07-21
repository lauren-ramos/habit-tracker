-- Tags on habits
alter table public.habits add column tags text[] not null default '{}';

-- Per-day note on a habit log
alter table public.habit_logs add column note text;

-- Subtasks completed for a given day's log
alter table public.habit_logs add column subtasks_done uuid[] not null default '{}';

-- HABIT SUBTASKS (static checklist attached to a habit)
create table public.habit_subtasks (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.habit_subtasks enable row level security;

create policy "habit_subtasks_all_own" on public.habit_subtasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index habit_subtasks_habit_id_idx on public.habit_subtasks(habit_id);

-- USER ACHIEVEMENTS (unlocks are evaluated client-side against ACHIEVEMENTS defs, persisted here)
create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_key text not null,
  unlocked_at timestamptz not null default now(),
  unique(user_id, achievement_key)
);

alter table public.user_achievements enable row level security;

create policy "user_achievements_select_own" on public.user_achievements for select using (auth.uid() = user_id);
create policy "user_achievements_insert_own" on public.user_achievements for insert with check (auth.uid() = user_id);

create index user_achievements_user_id_idx on public.user_achievements(user_id);
