-- Guestbook and mailbox letters on home islands (world/src/life/social.js, life/social.js).
-- Run after setup_friends.sql and setup_chat.sql (it uses public.chat_allowed and public.chat_blocks).
-- Safe to run again.
--
-- public.life_notes holds what friends leave on your island while they visit:
--   * kind 'guest': a line in your island's guestbook (1-120 characters). You, the friend who wrote it,
--     and your other friends (people who can visit you) can read it.
--   * kind 'mail': a letter in your mailbox (1-280 characters). Only you and the writer can read it.
-- Only a friend who you haven't blocked can write, as themselves, at most 10 notes in 10 minutes.
-- The owner can mark letters read and remove anything on their island; a writer can remove their own.
-- Live moments with friends (moves, high fives, fireworks) are not stored: they go over each
-- person's own channel "user:<id>" like the emotes (setup_realtime.sql).
begin;

create table if not exists public.life_notes (
  id bigint generated always as identity primary key,
  owner uuid not null references public.islands(user_id) on delete cascade,
  author uuid not null default auth.uid() references public.islands(user_id) on delete cascade,
  kind text not null check (kind in ('guest', 'mail')),
  body text not null check (char_length(body) between 1 and 280),
  created timestamptz not null default now(),
  read boolean not null default false,
  check (owner <> author),
  check (kind = 'mail' or char_length(body) <= 120)
);
create index if not exists life_notes_owner on public.life_notes (owner, kind, id desc);
create index if not exists life_notes_author on public.life_notes (author, created desc);

alter table public.life_notes enable row level security;
revoke all on public.life_notes from public, anon, authenticated;
grant select on public.life_notes to authenticated;
grant insert (owner, kind, body) on public.life_notes to authenticated;
grant update (read) on public.life_notes to authenticated;
grant delete on public.life_notes to authenticated;

-- Can the signed-in person see this island's guestbook? The owner and their friends can.
create or replace function public.life_guest_reader(island uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (auth.uid() = $1
    or exists (select 1 from public.friends f where f.user_id = auth.uid() and f.friend_id = $1));
$$;

drop policy if exists "life: read notes" on public.life_notes;
create policy "life: read notes" on public.life_notes for select to authenticated
  using (owner = (select auth.uid()) or author = (select auth.uid())
    or (kind = 'guest' and public.life_guest_reader(owner)
        and not exists (select 1 from public.chat_blocks b where b.user_id = (select auth.uid()) and b.blocked_id = author)));
drop policy if exists "life: write to a friend" on public.life_notes;
create policy "life: write to a friend" on public.life_notes for insert to authenticated
  with check (author = (select auth.uid()) and public.chat_allowed(owner));
drop policy if exists "life: owner marks read" on public.life_notes;
create policy "life: owner marks read" on public.life_notes for update to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
drop policy if exists "life: owner or writer removes" on public.life_notes;
create policy "life: owner or writer removes" on public.life_notes for delete to authenticated
  using (owner = (select auth.uid()) or author = (select auth.uid()));

-- Clean the text the same way as chat messages, refuse empty or long ones, at most 10 in 10 minutes.
create or replace function public.life_notes_before_insert()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.body := btrim(regexp_replace(regexp_replace(coalesce(new.body, ''),
    '[\u0001-\u0008\u000B-\u001F\u007F‎‏‪-‮⁦-⁩]', '', 'g'), '\s+', ' ', 'g'));
  if char_length(new.body) = 0 then raise exception 'Empty note' using errcode = 'PT400'; end if;
  if char_length(new.body) > (case when new.kind = 'guest' then 120 else 280 end) then
    raise exception 'Note too long' using errcode = 'PT400';
  end if;
  new.author := auth.uid(); new.created := now(); new.read := false;
  perform pg_advisory_xact_lock(hashtext('poco-life-notes:' || new.author::text));
  if (select count(*) from public.life_notes n
      where n.author = new.author and n.created > now() - interval '10 minutes') >= 10 then
    raise exception 'Too many notes, wait a little' using errcode = 'PT429';
  end if;
  return new;
end;
$$;
drop trigger if exists life_notes_before_insert on public.life_notes;
create trigger life_notes_before_insert before insert on public.life_notes
  for each row execute function public.life_notes_before_insert();

revoke execute on function public.life_guest_reader(uuid) from public, anon;
grant execute on function public.life_guest_reader(uuid) to authenticated;
revoke execute on function public.life_notes_before_insert() from public, anon, authenticated;
commit;
