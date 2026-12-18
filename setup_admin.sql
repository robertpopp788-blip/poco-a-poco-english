-- Overseer: lets the app owner read every account's saved progress (read only).
-- Safe to run twice. Who is an overseer is a row in public.admins, added in the database (never in this public repo).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
drop policy if exists "admins see themselves" on public.admins;
create policy "admins see themselves" on public.admins for select using (auth.uid() = user_id);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Every account with its saved progress. Returns nothing unless the caller is an overseer.
create or replace function public.overseer()
returns table (user_id uuid, email text, progress text, saved_at bigint, updated timestamptz, created timestamptz, last_sign_in timestamptz, island_code text, island_name text)
language sql stable security definer set search_path = public as $$
  select u.id, u.email::text, p.json, p.at, p.updated, u.created_at, u.last_sign_in_at, i.code, i.name
  from auth.users u
  left join public.progress p on p.user_id = u.id
  left join public.islands i on i.user_id = u.id
  where public.is_admin()
  order by greatest(p.updated, u.last_sign_in_at) desc nulls last;
$$;
revoke all on function public.overseer() from public, anon;
grant execute on function public.overseer() to authenticated;
