-- Friends in real time (realtime.js). Run in the Supabase SQL Editor after setup_friends.sql.
-- Safe to run again.
--
-- Realtime Authorization: who may join a PRIVATE channel is decided by RLS policies on
-- realtime.messages. realtime.topic() is the channel name without the "realtime:" prefix.
--
-- Every account has exactly one channel, "user:<their id>":
--   * Only its owner may WRITE to it: presence (where they are: which island, whose island,
--     inside the house or not, and how their character looks) and broadcast (their steps,
--     a wave or emote, a preset phrase, and on their own island its decorations).
--   * Only the owner and the owner's FRIENDS may READ it (public.friends rows are mutual).
-- So whatever you do, only your friends ever see you, wherever you are: your own island,
-- a friend's island, their house, or a learning island. Two people who are both friends of
-- the island owner, but not of each other, do not see each other.
--
-- Topics that do not start with "user:" match no policy, so they are refused.
begin;

-- Policies are evaluated as the signed-in user (role "authenticated"), so the friends lookup
-- below goes through the RLS of public.friends ("own friendships": user_id = auth.uid()),
-- which is exactly the question we ask. Compare as text so a malformed topic can never
-- raise a uuid cast error.
drop policy if exists "poco: friends read user channels" on realtime.messages;
create policy "poco: friends read user channels" on realtime.messages
  for select to authenticated
  using (
    realtime.messages.extension in ('broadcast', 'presence')
    and (select realtime.topic()) like 'user:%'
    and (
      (select realtime.topic()) = 'user:' || (select auth.uid())::text
      or exists (
        select 1 from public.friends f
        where f.user_id = (select auth.uid())
          and 'user:' || f.friend_id::text = (select realtime.topic())
      )
    )
  );

drop policy if exists "poco: write own user channel" on realtime.messages;
create policy "poco: write own user channel" on realtime.messages
  for insert to authenticated
  with check (
    realtime.messages.extension in ('broadcast', 'presence')
    and (select realtime.topic()) = 'user:' || (select auth.uid())::text
  );

commit;
