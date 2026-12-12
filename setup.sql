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
