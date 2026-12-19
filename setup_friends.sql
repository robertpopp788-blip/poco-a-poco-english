-- Run in the Supabase SQL Editor after setup.sql. Safe to run again.
begin;

create table if not exists public.islands (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  name text not null check (char_length(name) <= 64),
  eco jsonb not null check (jsonb_typeof(eco) = 'object' and
    eco - array['placed','wear','coop','land','total'] = '{}'::jsonb),
  updated timestamptz not null default now()
);

create table if not exists public.friends (
  user_id uuid not null references public.islands(user_id) on delete cascade,
  friend_id uuid not null references public.islands(user_id) on delete cascade,
  created timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (friend_id <> user_id)
);
create index if not exists friends_reverse on public.friends (friend_id);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.islands(user_id) on delete cascade,
  to_id uuid not null references public.islands(user_id) on delete cascade,
  kind text not null check (kind in ('heart','item')),
  item text,
  note text not null default '' check (char_length(note) <= 140),
  created timestamptz not null default now(),
  opened boolean not null default false,
  check (from_id <> to_id),
  check ((kind = 'heart' and item is null) or (kind = 'item' and item is not null))
);
create index if not exists gifts_inbox on public.gifts (to_id, opened, created desc);
create index if not exists gifts_sender on public.gifts (from_id, created desc);
-- The database decides when a day turns over, even on two devices sending at once.
create unique index if not exists gifts_daily_heart on public.gifts
  (from_id, to_id, ((created at time zone 'America/Mexico_City')::date)) where kind = 'heart';

alter table public.islands enable row level security;
alter table public.friends enable row level security;
alter table public.gifts enable row level security;

-- Only the RPCs below can publish, make mutual friendships or insert gifts.
-- Revoke Supabase's default table grants too, so a receiver can change ONLY opened.
revoke all on public.islands, public.friends, public.gifts from public, anon, authenticated;
grant select (user_id, name, eco, updated) on public.islands to authenticated;
grant select on public.friends, public.gifts to authenticated;
grant update (opened) on public.gifts to authenticated;

drop policy if exists "visit islands" on public.islands;
create policy "visit islands" on public.islands for select to authenticated using (true);
drop policy if exists "own friendships" on public.friends;
create policy "own friendships" on public.friends for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "sent or received" on public.gifts;
create policy "sent or received" on public.gifts for select to authenticated
  using (from_id = (select auth.uid()) or to_id = (select auth.uid()));
drop policy if exists "open once" on public.gifts;
create policy "open once" on public.gifts for update to authenticated
  using (to_id = (select auth.uid()) and not opened)
  with check (to_id = (select auth.uid()) and opened);

-- Definers use a fixed search path and derive the caller from the session.
-- Draw six independent five-bit values from the random part of a UUID.
-- A concurrent code collision retries, and an existing island keeps its code.
create or replace function public.publish_island(eco jsonb, name text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  bytes bytea;
  candidate text;
begin
  if me is null then raise exception 'Sign in required'; end if;
  loop
    bytes := uuid_send(gen_random_uuid());
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(bytes, i) % 32, 1), '' order by i)
      into candidate from generate_series(0,5) i;
    begin
      insert into public.islands as island (user_id, code, name, eco)
      values (me, candidate, left(trim(coalesce($2,'')), 64), $1)
      on conflict (user_id) do update
        set name = excluded.name, eco = excluded.eco, updated = now()
      returning island.code into candidate;
      return candidate;
    exception when unique_violation then
      -- Only the unique code constraint remains after ON CONFLICT (user_id).
    end;
  end loop;
end;
$$;

-- Signed-in visitors can read the public copy, but cannot list everyone's invite
-- codes. Return the code only to its owner or someone who already supplied it.
create or replace function public.get_island(code text default null)
returns setof public.islands language sql stable security definer set search_path = '' as $$
  select i.* from public.islands i where auth.uid() is not null and
    (($1 is null and i.user_id = auth.uid()) or i.code = upper(trim($1)));
$$;

create or replace function public.add_friend(code text)
returns table (name text, user_id uuid)
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other public.islands%rowtype;
begin
  if me is null then raise exception 'Sign in required'; end if;
  select i.* into other from public.islands i where i.code = upper(trim($1));
  if not found then raise exception 'Unknown island code' using errcode = 'PT404'; end if;
  if other.user_id = me then raise exception 'Own island code' using errcode = 'PT400'; end if;
  insert into public.friends (user_id, friend_id)
    values (me, other.user_id), (other.user_id, me) on conflict do nothing;
  return query select other.name, other.user_id;
end;
$$;

-- Invoker rights keep RLS in effect. Use the same calendar as the unique index.
create or replace function public.list_friends()
returns table (user_id uuid, name text, sent_today boolean)
language sql stable security invoker set search_path = '' as $$
  select i.user_id, i.name, exists (
    select 1 from public.gifts g where g.kind = 'heart'
      and g.from_id = f.user_id and g.to_id = f.friend_id
      and (g.created at time zone 'America/Mexico_City')::date =
          (now() at time zone 'America/Mexico_City')::date
  )
  from public.friends f join public.islands i on i.user_id = f.friend_id
  where f.user_id = auth.uid() order by f.created desc, i.user_id;
$$;

-- Ownership lives in private progress JSON on the devices. We can validate the
-- catalog ID and friendship here, but rely on the sender to remove one unused
-- copy after success. Inventory and the gift cannot be committed atomically.
create or replace function public.send_gift("to" uuid, kind text, item text default null, note text default '')
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not exists (
    select 1 from public.friends f where f.user_id = me and f.friend_id = $1
  ) then raise exception 'Friends only' using errcode = 'PT403'; end if;
  -- Keep in sync with world/catalog.js. Eggs and land are consumed on purchase.
  if $2 = 'item' and ($3 is null or $3 not in (
    'bench','picnic','lantern','banner','umbrella','campfire','hammock','mailbox','fountain',
    'kite','swing','trampoline','slide','easel','telescope','piano','rod','hottub',
    'sunflower','flowerbed','carrots','cherry','pond','windmill','coop',
    'freshegg','milk','wool','fluff','truffle','honey',
    'sunhat','crown','beanie','bow','glasses','backpack','dye_mint','dye_lav','dye_sun','dye_sky',
    'pbow','ptophat','pglasses','pbag','scarf_sky','scarf_sun','scarf_mint',
    'tomato','lettuce','pumpkin','apple','orange','mango','strawberry','blueberry',
    'sunflower_cut','tulip','marigold','mushroom_button','mushroom_oyster','mushroom_golden',
    'tilapia','koi','golden_carp','nopal','prickly_pear','agave_heart','corn','beans','squash',
    'chile','tomatillo','cilantro','cacao_pod','coffee_cherry','vanilla',
    'dish_salsa','dish_guacamole','dish_tamales','dish_pozole','dish_hot_chocolate','dish_cafe_de_olla',
    'dish_fruit_cup','dish_pumpkin_pie','dish_mushroom_soup','dish_berry_jam','dish_bouquet','dish_elote',
    'dish_nopal_salad','dish_chiles_rellenos','dish_flan','dish_honey_bread','dish_mango_smoothie',
    'dish_corn_tortillas','dish_berry_pie','dish_herb_tea'
  )) then raise exception 'Invalid gift item'; end if;
  insert into public.gifts (from_id, to_id, kind, item, note)
    values (me, $1, $2, $3, coalesce($4,'')) on conflict do nothing;
  return found;
end;
$$;

revoke execute on function public.publish_island(jsonb,text), public.get_island(text),
  public.add_friend(text), public.list_friends(), public.send_gift(uuid,text,text,text)
  from public, anon;
grant execute on function public.publish_island(jsonb,text), public.get_island(text),
  public.add_friend(text), public.list_friends(), public.send_gift(uuid,text,text,text)
  to authenticated;
commit;
