-- Poco a Poco: a history of everybody's progress, and a guard against older copies. For the switch to the remake (next/SWITCH.md).
-- NOT applied yet. Run it once in Supabase, on the day: SQL Editor -> New query -> paste -> Run. It can be run again without harm.
-- It changes nothing in public.progress. Needs setup.sql first.
--
-- 1. HISTORY  Before a progress row is replaced, the copy it had is kept in progress_history: at most one an hour, and always when the new one
--    has fewer carrots earned, starts over or loads a backup (S.next.epoch), or is the remake's first over v90's. 40 copies a person, 90 days.
-- 2. GUARD    The remake counts its saves in S.next.rev, and v90 leaves that number as it found it. A save with a smaller number than the row has
--    grew from an older copy (a page left open for days, a phone still on v90): it doesn't replace the row. It is kept in the history as 'refused',
--    so nothing is lost, and that page gets the usual answer. The remake never sends a smaller number.

create table if not exists public.progress_history (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  json text not null,
  at bigint not null default 0,
  why text not null,                       -- 'hour', 'less', 'over' (started over, a backup), 'v90' (its last save), 'refused'
  kept timestamptz not null default now()
);
create index if not exists progress_history_user on public.progress_history (user_id, kept desc);
alter table public.progress_history enable row level security;
drop policy if exists "own history read" on public.progress_history;
create policy "own history read" on public.progress_history for select using (auth.uid() = user_id);
revoke insert, update, delete, truncate on public.progress_history from anon, authenticated; -- only the function below writes

-- A number somewhere in a save; null when it isn't there or the text can't be read.
create or replace function public.progress_number(j text, path text[]) returns numeric
language plpgsql immutable set search_path = '' as $$
begin
  return (j::jsonb #>> path)::numeric;
exception when others then return null;
end $$;

create or replace function public.keep_progress() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  old_rev numeric := public.progress_number(old.json, '{next,rev}');
  new_rev numeric := coalesce(public.progress_number(new.json, '{next,rev}'), 0);
  reason text;
begin
  if new.json = old.json then return new; end if;
  if old_rev is not null and new_rev < old_rev then
    if not exists (select 1 from public.progress_history h where h.user_id = old.user_id and h.why = 'refused' and h.kept > now() - interval '10 minutes') then
      insert into public.progress_history (user_id, json, at, why) values (old.user_id, new.json, new.at, 'refused');
    else -- an old page saves every few seconds: its latest copy is enough
      update public.progress_history h set json = new.json, at = new.at
        where h.id = (select max(x.id) from public.progress_history x where x.user_id = old.user_id and x.why = 'refused');
    end if;
    return null; -- the row stays as it is
  end if;
  reason := case
    when old_rev is null and new_rev > 0 then 'v90'
    when coalesce(public.progress_number(new.json, '{next,epoch}'), 0) > coalesce(public.progress_number(old.json, '{next,epoch}'), 0) then 'over'
    when coalesce(public.progress_number(new.json, '{eco,total}'), 0) < coalesce(public.progress_number(old.json, '{eco,total}'), 0) then 'less'
    when not exists (select 1 from public.progress_history h where h.user_id = old.user_id and h.why <> 'refused' and h.kept > now() - interval '1 hour') then 'hour'
  end;
  if reason is not null then
    insert into public.progress_history (user_id, json, at, why) values (old.user_id, old.json, old.at, reason);
    delete from public.progress_history h where h.user_id = old.user_id
      and (h.kept < now() - interval '90 days' or h.id not in (select x.id from public.progress_history x where x.user_id = old.user_id order by x.id desc limit 40));
  end if;
  return new;
end $$;
revoke execute on function public.keep_progress() from public, anon, authenticated;

drop trigger if exists keep_progress on public.progress;
create trigger keep_progress before update on public.progress for each row execute function public.keep_progress();

-- Going back to v90 (next/SWITCH.md, Rolling back): a phone that starts from an empty v90 has no number and would be refused for ever. So first:
--   drop trigger if exists keep_progress on public.progress;
-- One person's copies:           select id, why, kept, length(json) from public.progress_history where user_id = '...' order by id desc;
-- Putting one back (S.next.rev must not be smaller than the row's, so with the trigger off):
--   alter table public.progress disable trigger keep_progress;
--   update public.progress p set json = h.json, at = (extract(epoch from now()) * 1000)::bigint, updated = now() from public.progress_history h where h.id = ... and p.user_id = h.user_id;
--   alter table public.progress enable trigger keep_progress;
