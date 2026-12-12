-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  json text not null,
  at bigint not null default 0,
  updated timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "own row read" on public.progress;
drop policy if exists "own row insert" on public.progress;
drop policy if exists "own row update" on public.progress;

create policy "own row read"   on public.progress for select using (auth.uid() = user_id);
create policy "own row insert" on public.progress for insert with check (auth.uid() = user_id);
create policy "own row update" on public.progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Push notification sign-ups (one row per phone)
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sub jsonb not null,
  times text[] not null default '{}',
  tz text not null default 'America/Mexico_City',
  last_sent text
);
alter table public.push_subs enable row level security;
drop policy if exists "own subs" on public.push_subs;
create policy "own subs" on public.push_subs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Every time she taps "My answer should count" (accepted or refused), for the daily review
create table if not exists public.protests (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,            -- 'word' or 'sentence'
  item text not null,            -- vocab id (v1-3) or paragraph sentence id (p2-1)
  to_es boolean not null,        -- she typed Spanish
  prompt text not null,          -- what she saw
  expected text not null,        -- the app's answer
  answer text not null,          -- what she typed
  auto_ok boolean not null,      -- what the automatic check decided
  reviewed boolean not null default false,
  verdict text,                  -- daily review: 'approved' / 'rejected' + note
  created_at timestamptz not null default now()
);
alter table public.protests enable row level security;
drop policy if exists "own protests insert" on public.protests;
drop policy if exists "own protests read" on public.protests;
create policy "own protests insert" on public.protests for insert with check (auth.uid() = user_id);
create policy "own protests read" on public.protests for select using (auth.uid() = user_id);
