-- Chat between friends (chat.js, world/src/chat.js). Run after setup_friends.sql and setup_realtime.sql.
-- Safe to run again.
--
-- public.messages holds private messages (DMs) for history and offline delivery:
--   * only the sender and the receiver can read a message;
--   * only the sender can write one, only to a friend (public.friends), only if the receiver hasn't
--     blocked them, 1-280 characters, at most 20 a minute (trigger chat_before_insert);
--   * the receiver can only mark messages read or reported (chat_read, chat_report).
-- A new message is also pushed live to the receiver's private Realtime topic "inbox:<receiver>",
-- which nobody but the receiver can read. The app polls as a fallback.
-- Live talk on an island (speech bubbles) is not stored: it goes over the sender's own channel
-- "user:<id>" like the emotes (setup_realtime.sql).
-- public.chat_blocks: who you have blocked (muted). public.chat_reports: messages someone reported,
-- for a person to look at later. Nobody can read reports through the API.
begin;

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.islands(user_id) on delete cascade,
  receiver uuid not null references public.islands(user_id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  created timestamptz not null default now(),
  read boolean not null default false,
  reported boolean not null default false,
  check (sender <> receiver)
);
create index if not exists messages_inbox on public.messages (receiver, sender, id desc);
create index if not exists messages_sent on public.messages (sender, created desc);

create table if not exists public.chat_blocks (
  user_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created timestamptz not null default now(),
  primary key (user_id, blocked_id),
  check (user_id <> blocked_id)
);

create table if not exists public.chat_reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reported uuid not null references auth.users(id) on delete cascade,
  message bigint references public.messages(id) on delete set null,
  body text not null default '' check (char_length(body) <= 280),
  place text not null default '' check (char_length(place) <= 80),
  created timestamptz not null default now()
);

alter table public.messages enable row level security;
alter table public.chat_blocks enable row level security;
alter table public.chat_reports enable row level security;

-- Only the columns below are writable through the API; everything else is set by the database.
revoke all on public.messages, public.chat_blocks, public.chat_reports from public, anon, authenticated;
grant select on public.messages to authenticated;
grant insert (sender, receiver, body) on public.messages to authenticated;
grant update (read, reported) on public.messages to authenticated;
grant select, insert, delete on public.chat_blocks to authenticated;
grant insert (reported, message, body, place) on public.chat_reports to authenticated;

-- Friends with the receiver, and not blocked by them. A definer, because the receiver's
-- blocks are private to the receiver (their RLS hides them from the sender).
create or replace function public.chat_allowed(receiver uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
    and exists (select 1 from public.friends f where f.user_id = auth.uid() and f.friend_id = $1)
    and not exists (select 1 from public.chat_blocks b where b.user_id = $1 and b.blocked_id = auth.uid());
$$;

drop policy if exists "chat: sender or receiver reads" on public.messages;
create policy "chat: sender or receiver reads" on public.messages for select to authenticated
  using (sender = (select auth.uid()) or receiver = (select auth.uid()));
drop policy if exists "chat: send to a friend" on public.messages;
create policy "chat: send to a friend" on public.messages for insert to authenticated
  with check (sender = (select auth.uid()) and public.chat_allowed(receiver));
drop policy if exists "chat: receiver marks" on public.messages;
create policy "chat: receiver marks" on public.messages for update to authenticated
  using (receiver = (select auth.uid())) with check (receiver = (select auth.uid()));

drop policy if exists "chat: own blocks" on public.chat_blocks;
create policy "chat: own blocks" on public.chat_blocks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "chat: report" on public.chat_reports;
create policy "chat: report" on public.chat_reports for insert to authenticated
  with check (reporter = (select auth.uid()));

-- Clean the text, refuse empty or long ones, and at most 20 messages a minute per sender.
-- The lock makes two devices sending at the same moment count one after the other.
create or replace function public.chat_before_insert()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.body := btrim(regexp_replace(regexp_replace(coalesce(new.body, ''),
    '[\u0001-\u0008\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]', '', 'g'), '\s+', ' ', 'g'));
  if char_length(new.body) = 0 then raise exception 'Empty message' using errcode = 'PT400'; end if;
  if char_length(new.body) > 280 then raise exception 'Message too long' using errcode = 'PT400'; end if;
  new.created := now(); new.read := false; new.reported := false;
  perform pg_advisory_xact_lock(hashtext('poco-chat:' || new.sender::text));
  if (select count(*) from public.messages m
      where m.sender = new.sender and m.created > now() - interval '1 minute') >= 20 then
    raise exception 'Too many messages, wait a minute' using errcode = 'PT429';
  end if;
  return new;
end;
$$;
drop trigger if exists chat_before_insert on public.messages;
create trigger chat_before_insert before insert on public.messages
  for each row execute function public.chat_before_insert();

-- Live delivery: a broadcast on the receiver's private inbox topic. If Realtime can't take it,
-- the message is still saved and the app finds it on its next poll.
create or replace function public.chat_after_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    perform realtime.send(
      jsonb_build_object('id', new.id, 'sender', new.sender, 'receiver', new.receiver, 'body', new.body, 'created', new.created),
      'dm', 'inbox:' || new.receiver::text, true);
  exception when others then
    null;
  end;
  return new;
end;
$$;
drop trigger if exists chat_after_insert on public.messages;
create trigger chat_after_insert after insert on public.messages
  for each row execute function public.chat_after_insert();

-- Only the receiver can read their inbox topic. Nobody writes to it from the app:
-- the insert policy in setup_realtime.sql only allows "user:<own id>".
drop policy if exists "poco: own inbox" on realtime.messages;
create policy "poco: own inbox" on realtime.messages
  for select to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and (select realtime.topic()) = 'inbox:' || (select auth.uid())::text
  );

-- RPCs. Invoker rights: RLS and the triggers above apply to every one of them.
create or replace function public.send_message("to" uuid, body text)
returns table (id bigint, created timestamptz, body text)
language sql volatile security invoker set search_path = '' as $$
  insert into public.messages (sender, receiver, body) values (auth.uid(), $1, $2)
  returning messages.id, messages.created, messages.body;
$$;

create or replace function public.chat_read(friend uuid)
returns integer language sql volatile security invoker set search_path = '' as $$
  with done as (
    update public.messages set read = true
    where receiver = auth.uid() and sender = $1 and not read returning 1
  ) select count(*)::integer from done;
$$;

-- Hide a message from yourself and flag it.
create or replace function public.chat_report(message bigint)
returns boolean language plpgsql volatile security invoker set search_path = '' as $$
declare
  m public.messages%rowtype;
begin
  update public.messages set reported = true, read = true
    where id = $1 and receiver = auth.uid() returning * into m;
  if not found then return false; end if;
  insert into public.chat_reports (reported, message, body, place) values (m.sender, m.id, m.body, 'dm');
  return true;
end;
$$;

-- Unread messages per friend, leaving out reported ones and people you blocked.
create or replace function public.chat_unread()
returns table (sender uuid, n integer)
language sql stable security invoker set search_path = '' as $$
  select m.sender, count(*)::integer from public.messages m
  where m.receiver = auth.uid() and not m.read and not m.reported
    and not exists (select 1 from public.chat_blocks b where b.user_id = auth.uid() and b.blocked_id = m.sender)
  group by m.sender;
$$;

revoke execute on function public.chat_allowed(uuid), public.send_message(uuid, text), public.chat_read(uuid),
  public.chat_report(bigint), public.chat_unread() from public, anon;
grant execute on function public.chat_allowed(uuid), public.send_message(uuid, text), public.chat_read(uuid),
  public.chat_report(bigint), public.chat_unread() to authenticated;
revoke execute on function public.chat_before_insert(), public.chat_after_insert() from public, anon, authenticated;
commit;
