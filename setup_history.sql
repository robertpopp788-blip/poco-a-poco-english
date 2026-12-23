-- Poco a Poco: a history of everybody's progress, and a guard against older copies. For the switch to the remake (next/SWITCH.md).
-- NOT applied yet. Run it once in Supabase, on the day: SQL Editor -> New query -> paste -> Run. It can be run again without harm.
-- It changes nothing in public.progress. Needs setup.sql first.
--
-- 1. HISTORY  Before a progress row is replaced, the copy it had is kept in progress_history: at most one an hour, and always when the new one
--    has fewer carrots earned, starts over or loads a backup (S.next.epoch), or is the remake's first over v90's. For each person: 40 copies,
--    90 days, 24 MB in all, the oldest go first. v90's last copies (the newest three) stay 60 days whatever else is saved. Refused copies have
--    their own limits: 6 of them, 30 days. So do texts that can't be read ('odd'): always kept when something takes their place, 12 of them, 90 days.
-- 2. GUARD    The remake counts its saves in S.next.rev, and v90 leaves that number as it found it. A save with a smaller number than the row has
--    grew from an older copy (a page left open for days, a phone still on v90): it doesn't replace the row. It is kept in the history as 'refused',
--    so nothing is lost, and that page gets the usual answer. The remake never sends a smaller number.
--    Only a plain whole number from 0 to 2^53 - 1 counts as one. A row with anything else there (or nothing) refuses nobody, and a save with anything
--    else there isn't refused either: it goes in, and what it replaced is kept.
-- When no copy can be kept (a full disk, this table gone) the save still goes through, with one exception: when it is an older copy, or nobody can tell
-- that it isn't. It would take the place of newer progress that is then nowhere. That save gets an error instead: the row stays, the page says that it
-- isn't saved yet, keeps it on its device and tries again.

create table if not exists public.progress_history (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  json text not null,
  at bigint not null default 0,
  why text not null,                       -- 'hour', 'less', 'over' (started over, a backup), 'v90' (its last save), 'odd' (couldn't be read), 'refused'
  kept timestamptz not null default now()
);
create index if not exists progress_history_user on public.progress_history (user_id, kept desc);
alter table public.progress_history enable row level security;
drop policy if exists "own history read" on public.progress_history;
create policy "own history read" on public.progress_history for select using (auth.uid() = user_id);
revoke insert, update, delete, truncate on public.progress_history from anon, authenticated; -- only the function below writes
revoke all on sequence public.progress_history_id_seq from public, anon, authenticated; -- nobody but it moves the counter of the rows


-- The save as jsonb; null when the text can't be read. And a number somewhere in it.
create or replace function public.progress_json(j text) returns jsonb
language plpgsql immutable set search_path = '' as $$
begin return j::jsonb; exception when others then return null; end $$;
create or replace function public.progress_number(j jsonb, path text[]) returns numeric
language plpgsql immutable set search_path = '' as $$
declare v numeric;
begin v := (j #>> path)::numeric; return case when v::text in ('NaN', 'Infinity', '-Infinity') then null else v end; exception when others then return null; end $$;
-- S.next.rev, only as the remake writes it: a number, whole, from 0 to 2^53 - 1.
create or replace function public.progress_rev(j jsonb) returns numeric
language plpgsql immutable set search_path = '' as $$
declare v numeric;
begin
  if jsonb_typeof(j #> '{next,rev}') is distinct from 'number' then return null; end if;
  v := (j #>> '{next,rev}')::numeric; return case when v between 0 and 9007199254740991 and v = trunc(v) then v end;
exception when others then return null; end $$;

create or replace function public.keep_progress() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  o jsonb; n jsonb; old_rev numeric; new_rev numeric; reason text; last_refused bigint; refused boolean := false; unsure boolean := true; -- until it is worked out below
  failed boolean := false;
begin
  if new.json is not distinct from old.json then return new; end if;
  begin -- from here to "exception" an error undoes only what this function did
    o := public.progress_json(old.json); n := public.progress_json(new.json);
    if jsonb_typeof(o) is distinct from 'object' then o := null; end if; -- "null", "[]", "5": no progress
    old_rev := public.progress_rev(o); new_rev := public.progress_rev(n);
    if new_rev is null and n is not null and not coalesce(jsonb_typeof(n -> 'next') = 'object' and n -> 'next' ? 'rev', false) then new_rev := 0; end if; -- no number at all: v90, which never heard of the remake
    refused := coalesce(new_rev < old_rev, false); -- null: a text or a number that can't be read says nothing about its age. It goes in, and the one it replaces is kept
    unsure := (old_rev is not null and new_rev is null) or (o is null and coalesce(new_rev, 0) = 0); -- (the remake reads the row before it writes over it, v90 doesn't)
    if refused then
      select max(h.id) into last_refused from public.progress_history h where h.user_id = old.user_id and h.why = 'refused' and h.kept > now() - interval '10 minutes';
      if last_refused is null then insert into public.progress_history (user_id, json, at, why) values (old.user_id, new.json, new.at, 'refused');
      else update public.progress_history h set json = new.json, at = new.at where h.id = last_refused; -- an old page saves every few seconds: its latest copy is enough
      end if;
    else
      reason := case
        when o is null then 'odd'
        when old_rev is null and new_rev > 0 then 'v90'
        when coalesce(public.progress_number(n, '{next,epoch}'), 0) > coalesce(public.progress_number(o, '{next,epoch}'), 0) then 'over'
        when new_rev is null then 'less'
        when coalesce(public.progress_number(n, '{eco,total}'), 0) < coalesce(public.progress_number(o, '{eco,total}'), 0) then 'less'
        when not exists (select 1 from public.progress_history h where h.user_id = old.user_id and h.why <> 'refused' and h.kept > now() - interval '1 hour') then 'hour'
      end;
      if reason is not null then insert into public.progress_history (user_id, json, at, why) values (old.user_id, old.json, old.at, reason); end if;
    end if;
    if refused or reason is not null then
      delete from public.progress_history d using (
        select h.id, h.why, h.kept,
          row_number() over (partition by case when h.why in ('refused', 'v90', 'odd') then h.why end order by h.id desc) as nth, -- each of these counts for itself
          row_number() over (order by h.id desc) as recent,
          sum(length(h.json)) over (order by (h.why = 'v90') desc, h.id desc) as size_so_far          -- v90's first, then the newest
        from public.progress_history h where h.user_id = old.user_id) x
      where d.id = x.id and not (x.why = 'v90' and x.nth <= 3 and x.kept > now() - interval '60 days') and x.recent > 1 and (
        x.kept < now() - interval '90 days' or x.size_so_far > 24000000
        or (x.why = 'refused' and (x.nth > 6 or x.kept < now() - interval '30 days')) or (x.why = 'odd' and x.nth > 12) or x.nth > 40);
    end if;
  exception when others then raise warning 'keep_progress: %', sqlerrm; failed := true; -- no copy this time
  end;
  if failed and (refused or unsure) then raise exception 'keep_progress: this may be an older copy, and what it replaces can''t be kept'; end if; -- the row stays, and the page hears that it isn't saved
  if refused then return null; end if; -- the row stays as it is: it holds something newer
  return new;
end $$;
revoke execute on function public.keep_progress() from public, anon, authenticated;

drop function if exists public.progress_number(text, text[]); -- an earlier form of this file
drop trigger if exists keep_progress on public.progress;
create trigger keep_progress before update on public.progress for each row execute function public.keep_progress();

-- Going back to v90 (next/SWITCH.md, Rolling back): a phone that starts from an empty v90 has no number and would be refused for ever. So first:
--   drop trigger if exists keep_progress on public.progress;
-- One person's copies:           select id, why, kept, length(json) from public.progress_history where user_id = '...' order by id desc;
-- Putting one back (S.next.rev must not be smaller than the row's, so with the trigger off):
--   alter table public.progress disable trigger keep_progress;
--   update public.progress p set json = h.json, at = (extract(epoch from now()) * 1000)::bigint, updated = now() from public.progress_history h where h.id = ... and p.user_id = h.user_id;
--   alter table public.progress enable trigger keep_progress;
