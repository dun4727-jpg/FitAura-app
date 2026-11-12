-- PulseFit schema — run this in the Supabase SQL editor, then supply
-- VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. The app switches to Postgres
-- automatically (see src/lib/repository.ts) with no component changes.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- users
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid references auth.users (id) on delete cascade,
  name text not null,
  email text unique not null,
  profile_photo text,
  fitness_level text not null default 'Intermediate'
    check (fitness_level in ('Beginner', 'Intermediate', 'Advanced')),
  fitness_goal text not null default 'Build muscle',
  weight numeric(5, 1) not null default 70,
  height numeric(5, 1) not null default 170,
  age int,
  preferred_duration int not null default 30,
  units text not null default 'metric' check (units in ('metric', 'imperial')),
  reminders jsonb not null default '{"enabled": true, "time": "07:00", "days": ["Monday","Tuesday","Wednesday","Thursday","Friday"]}',
  notifications jsonb not null default '{"workout_reminders": true, "rest_day_nudges": false, "weekly_report": true, "streak_alerts": true}',
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------ exercises
create table if not exists public.exercises (
  id text primary key,
  name text not null,
  category text not null,
  description text,
  target_muscles text[] not null default '{}',
  difficulty text not null default 'Beginner'
    check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  image_url text,
  video_url text,
  recommended_sets int,
  recommended_reps text,
  rest_seconds int,
  met numeric(4, 1)
);

-- --------------------------------------------------------- workout_plans
create table if not exists public.workout_plans (
  id text primary key,
  user_id uuid references public.users (id) on delete cascade not null,
  workout_name text not null,
  category text not null,
  duration int not null default 30,
  scheduled_day text not null,
  exercise_ids text[] not null default '{}',
  target_muscles text[] not null default '{}',
  sets int,
  reps int,
  rest_seconds int,
  goal text,
  image_url text,
  accent text,
  intensity text,
  note text,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------ workout_sessions
create table if not exists public.workout_sessions (
  id text primary key,
  user_id uuid references public.users (id) on delete cascade not null,
  workout_plan_id text references public.workout_plans (id) on delete set null,
  workout_name text not null,
  category text not null,
  start_time timestamptz not null,
  end_time timestamptz,
  duration_minutes int not null default 0,
  calories_burned int not null default 0,
  completion_status text not null default 'completed'
    check (completion_status in ('completed', 'partial', 'abandoned')),
  exercises_completed int not null default 0,
  total_exercises int not null default 0,
  sets_completed int not null default 0
);

-- ------------------------------------------------------ workout_progress
create table if not exists public.workout_progress (
  id text primary key,
  user_id uuid references public.users (id) on delete cascade not null,
  session_id text references public.workout_sessions (id) on delete cascade,
  exercise_id text references public.exercises (id) on delete set null,
  exercise_name text,
  sets int not null default 0,
  repetitions int not null default 0,
  duration int not null default 0,
  date date not null default current_date
);

-- ---------------------------------------------------------- weight_logs
create table if not exists public.weight_logs (
  id text primary key,
  user_id uuid references public.users (id) on delete cascade not null,
  weight numeric(5, 1) not null,
  date date not null default current_date,
  unique (user_id, date)
);

create index if not exists workout_sessions_user_start_idx
  on public.workout_sessions (user_id, start_time desc);
create index if not exists workout_progress_session_idx
  on public.workout_progress (session_id);
create index if not exists workout_plans_user_day_idx
  on public.workout_plans (user_id, scheduled_day);

-- Row level security: every row is scoped to the signed-in athlete.
alter table public.users enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_progress enable row level security;
alter table public.weight_logs enable row level security;

create policy "users read own row" on public.users
  for select using (auth_id = auth.uid());
create policy "users write own row" on public.users
  for update using (auth_id = auth.uid());

create policy "exercises are readable" on public.exercises
  for select using (true);

create policy "plans are owned" on public.workout_plans
  for all using (
    user_id in (select id from public.users where auth_id = auth.uid())
  ) with check (
    user_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "sessions are owned" on public.workout_sessions
  for all using (
    user_id in (select id from public.users where auth_id = auth.uid())
  ) with check (
    user_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "progress is owned" on public.workout_progress
  for all using (
    user_id in (select id from public.users where auth_id = auth.uid())
  ) with check (
    user_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "weights are owned" on public.weight_logs
  for all using (
    user_id in (select id from public.users where auth_id = auth.uid())
  ) with check (
    user_id in (select id from public.users where auth_id = auth.uid())
  );
