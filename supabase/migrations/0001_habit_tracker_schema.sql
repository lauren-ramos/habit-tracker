create extension if not exists pgcrypto;

-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Herói',
  avatar_key text not null default 'girl_1',
  level int not null default 1,
  xp int not null default 0,
  xp_to_next int not null default 20,
  hp int not null default 20,
  max_hp int not null default 20,
  gems int not null default 0,
  last_processed_date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

-- auto-create profile on signup
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', 'Herói'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- HABITS
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  why text,
  icon text not null default '⭐',
  category text not null default 'custom' check (category in ('life','health','sports','mind','custom')),
  habit_type text not null default 'strength' check (habit_type in ('strength','intelligence','agility')),
  frequency jsonb not null default '{"type":"daily"}'::jsonb,
  completion_criteria text not null default 'forever' check (completion_criteria in ('forever','until_date','count')),
  completion_target int,
  daily_checkins int not null default 1,
  difficulty text not null default 'easy' check (difficulty in ('easy','medium','hard')),
  reminder_time time,
  color text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.habits enable row level security;

create policy "habits_all_own" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index habits_user_id_idx on public.habits(user_id);

-- HABIT LOGS
create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  checkins_done int not null default 0,
  completed boolean not null default false,
  xp_earned int not null default 0,
  gems_earned int not null default 0,
  created_at timestamptz not null default now(),
  unique(habit_id, date)
);

alter table public.habit_logs enable row level security;

create policy "habit_logs_all_own" on public.habit_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index habit_logs_user_date_idx on public.habit_logs(user_id, date);
create index habit_logs_habit_id_idx on public.habit_logs(habit_id);

-- HABIT TEMPLATES (public read-only catalog)
create table public.habit_templates (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('life','health','sports','mind')),
  title text not null,
  description text,
  icon text not null,
  habit_type text not null default 'strength' check (habit_type in ('strength','intelligence','agility')),
  difficulty text not null default 'easy' check (difficulty in ('easy','medium','hard')),
  sort_order int not null default 0
);

alter table public.habit_templates enable row level security;

create policy "habit_templates_select_all" on public.habit_templates for select using (true);

-- REWARDS
create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  icon text not null default '🎁',
  cost_gems int not null default 10,
  created_at timestamptz not null default now()
);

alter table public.rewards enable row level security;

create policy "rewards_all_own" on public.rewards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- REWARD REDEMPTIONS
create table public.reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references public.rewards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  redeemed_at timestamptz not null default now()
);

alter table public.reward_redemptions enable row level security;

create policy "reward_redemptions_all_own" on public.reward_redemptions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
