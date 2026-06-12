-- OtokoMigaki 初期スキーマ（ARCHITECTURE.md §4 準拠）

-- users: auth.users と1対1
create table public.users (
  id            uuid references auth.users primary key,
  name          text not null,
  level         int default 1,
  total_score   int default 0,
  streak_days   int default 0,
  last_active   timestamptz default now(),
  created_at    timestamptz default now()
);

-- サインアップ時に users 行を自動作成
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', 'ユーザー'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- カテゴリ別スコア
create table public.category_scores (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references public.users(id) on delete cascade unique not null,
  appearance     int default 0,
  communication  int default 0,
  inner_self     int default 0,
  lifestyle      int default 0,
  career         int default 0,
  updated_at     timestamptz default now()
);

-- ミッション（ユーザー別）
create table public.missions (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references public.users(id) on delete cascade not null,
  slug           text not null,
  title          text not null,
  description    text,
  category       text not null,
  freq_days      int not null,
  penalty_pts    int not null,
  reward_pts     int not null,
  last_done_at   timestamptz,
  is_active      boolean default true,
  created_at     timestamptz default now()
);

create table public.mission_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.users(id) on delete cascade not null,
  mission_id  uuid references public.missions(id) on delete cascade not null,
  done_at     timestamptz default now(),
  pts_earned  int
);

create table public.score_history (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.users(id) on delete cascade not null,
  score       int not null,
  category    text,
  reason      text,
  delta       int not null,
  recorded_at timestamptz default now()
);

create table public.achievements (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references public.users(id) on delete cascade not null,
  badge_id     text not null,
  earned_at    timestamptz default now(),
  unique (user_id, badge_id)
);

-- weekly_plans: AI機能フェーズで使用（テーブルのみ先行作成）
create table public.weekly_plans (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references public.users(id) on delete cascade not null,
  plan_json    jsonb not null,
  week_start   date not null,
  is_active    boolean default true,
  created_at   timestamptz default now()
);

-- RLS: 全テーブル user_id = auth.uid() のみ許可
alter table public.users enable row level security;
alter table public.category_scores enable row level security;
alter table public.missions enable row level security;
alter table public.mission_logs enable row level security;
alter table public.score_history enable row level security;
alter table public.achievements enable row level security;
alter table public.weekly_plans enable row level security;

create policy "own users" on public.users
  for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own category_scores" on public.category_scores
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own missions" on public.missions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own mission_logs" on public.mission_logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own score_history" on public.score_history
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own achievements" on public.achievements
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own weekly_plans" on public.weekly_plans
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Realtime 配信対象
alter publication supabase_realtime add table public.category_scores;
alter publication supabase_realtime add table public.users;
