-- Kenyon Market: every table the app needs today.
-- Profiles (Kenyon-only sign-in), listings, photos, bids, messages, ratings, reports, blocks,
-- price history and the research event log (docs/mvp.md 4.4, docs/decisions.md 2026-10-17 and 2026-10-19).
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Run it once. It stops with an error if the tables already exist, so nothing gets overwritten.
--
-- Not here yet (later build-plan steps): the nightly price job (Phase 7), notifications and saved searches.
-- Until the nightly job exists, current_price stays at the starting price (or the top bid for auctions).

-- ---------------------------------------------------------------------------------------------
-- 0. Private helpers (the private schema is not reachable from the app's API)
-- ---------------------------------------------------------------------------------------------

create schema if not exists private;

-- A secret salt so the event log can't be matched back to user ids without the database.
create table private.settings (key text primary key, value text not null);
insert into private.settings values ('event_salt', gen_random_uuid()::text);

-- The anonymized id written to the event log instead of the real user id.
create function private.anon_id(uid uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case when uid is null then null
    else md5((select value from private.settings where key = 'event_salt') || uid::text) end;
$$;

-- Append one row to the research log. Used by the triggers below and callable from the app
-- (for events the database can't see, like profile_viewed).
create function private.log(kind text, listing uuid, payload jsonb default '{}') returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.events (event_type, user_hash, listing_id, payload)
  values (kind, private.anon_id(auth.uid()), listing, coalesce(payload, '{}'));
end $$;

-- Keeps updated_at current.
create function private.touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------------------------

create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  display_handle text not null unique check (char_length(display_handle) between 3 and 20),
  first_name     text check (char_length(first_name) <= 40),
  last_initial   text check (char_length(last_initial) <= 1),
  photo_mode     text not null default 'google' check (photo_mode in ('google', 'upload', 'none')),
  photo_path     text,                       -- Google photo URL, or a path in the avatars bucket
  class_year     smallint check (class_year between 2020 and 2035),
  dorm           text,                       -- building only, never a room
  bio            text not null default '' check (char_length(bio) <= 150),
  is_admin       boolean not null default false,
  consented_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.listings (
  id                uuid primary key default gen_random_uuid(),
  seller_id         uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title             text not null check (char_length(title) between 1 and 80),
  description       text not null default '' check (char_length(description) <= 1000),
  category          text not null check (category in ('books', 'electronics', 'furniture', 'kitchen', 'clothing', 'sports')),
  condition         text check (char_length(condition) <= 60),
  pickup            text,                    -- dorm, or course code for books (the app's `where`)
  format            text not null default 'buy' check (format in ('buy', 'auction')),
  start_price       integer not null check (start_price between 0 and 9999),   -- Buy now: price. Auction: starting bid.
  floor_price       integer not null default 0 check (floor_price >= 0),       -- Buy now only
  curve             text not null default 'moderate' check (curve in ('fixed', 'hold', 'moderate', 'aggressive')),
  after_end         text not null default 'free' check (after_end in ('free', 'remove')),
  current_price     integer not null default 0,  -- owned by the database (CLAUDE.md rule 1)
  status            text not null default 'active' check (status in ('active', 'free', 'sold', 'removed', 'expired')),
  listed_at         timestamptz not null default now(),
  ends_at           timestamptz not null,
  status_changed_at timestamptz,             -- when it turned free, sold, or was removed
  sold_to           uuid references public.profiles (id) on delete set null,
  sold_for          integer check (sold_for >= 0),   -- 0 = given away free
  sold_at           timestamptz,
  view_count        integer not null default 0,
  ai_suggestion     jsonb,                   -- the model's raw suggestion, kept next to the seller's final version
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (floor_price <= start_price),
  check (ends_at > listed_at)
);

create table public.listing_photos (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.listings (id) on delete cascade,
  storage_path text not null,                -- path in the listing-photos bucket: <seller id>/<file>
  position     smallint not null check (position between 0 and 3),   -- 0 is the cover
  unique (listing_id, position)
);

create table public.bids (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  bidder_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  amount     integer not null check (amount > 0),
  created_at timestamptz not null default now()
);

create table public.threads (
  id             uuid primary key default gen_random_uuid(),
  listing_id     uuid not null references public.listings (id) on delete cascade,
  buyer_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  seller_id      uuid not null references public.profiles (id) on delete cascade,
  buyer_read_at  timestamptz not null default now(),
  seller_read_at timestamptz not null default 'epoch',
  created_at     timestamptz not null default now(),
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);

create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null references public.threads (id) on delete cascade,
  sender_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table public.ratings (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  from_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  to_id      uuid not null references public.profiles (id) on delete cascade,
  to_role    text not null check (to_role in ('seller', 'buyer')),   -- what `to` was in the sale
  stars      smallint not null check (stars between 1 and 5),
  tags       text[] not null default '{}',
  body       text not null default '' check (char_length(body) <= 200),
  reply_body text check (char_length(reply_body) between 1 and 200),
  reply_at   timestamptz,
  created_at timestamptz not null default now(),
  unique (listing_id, from_id)               -- once per sale per direction
);

create table public.review_reports (
  rating_id   uuid not null references public.ratings (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reason      text not null check (reason in ('abusive', 'fake', 'other')),
  created_at  timestamptz not null default now(),
  primary key (rating_id, reporter_id)
);

create table public.blocks (
  blocker_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.price_history (
  id         bigint generated always as identity primary key,
  listing_id uuid not null references public.listings (id) on delete cascade,
  price      integer not null,
  reason     text not null check (reason in ('start', 'nightly', 'edit', 'bid')),
  changed_at timestamptz not null default now()
);

-- The research log. Append-only, anonymized ids, no foreign keys so rows outlive deleted listings.
create table public.events (
  id         bigint generated always as identity primary key,
  event_type text not null,
  user_hash  text,
  listing_id uuid,
  payload    jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index on public.listings (status, created_at desc);
create index on public.listings (seller_id);
create index on public.listing_photos (listing_id);
create index on public.bids (listing_id, amount desc);
create index on public.threads (buyer_id);
create index on public.threads (seller_id);
create index on public.messages (thread_id, created_at);
create index on public.ratings (to_id, to_role);
create index on public.price_history (listing_id, changed_at);
create index on public.events (event_type, created_at);

create trigger touch before update on public.profiles for each row execute function private.touch();
create trigger touch before update on public.listings for each row execute function private.touch();

-- Is either person blocking the other? (Runs as the owner so it can see both sides' blocks.)
create function public.is_blocked(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

-- ---------------------------------------------------------------------------------------------
-- 2. Sign-up: Kenyon accounts only, and every new account gets a profile
-- ---------------------------------------------------------------------------------------------

-- The real Kenyon-only guard (hd=kenyon.edu on the Google button can be bypassed).
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  words  text[];
  handle text;
  tries  int := 0;
begin
  if lower(coalesce(new.email, '')) not like '%@kenyon.edu' then
    raise exception 'Kenyon Market is only for @kenyon.edu accounts';
  end if;

  words := regexp_split_to_array(trim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')), '\s+');

  loop
    handle := 'student-' || lpad(floor(random() * 10000)::text, 4, '0');
    exit when not exists (select 1 from public.profiles where display_handle = handle) or tries > 20;
    tries := tries + 1;
  end loop;

  insert into public.profiles (id, display_handle, first_name, last_initial, photo_path)
  values (
    new.id,
    handle,
    nullif(words[1], ''),
    case when array_length(words, 1) > 1 then upper(left(words[array_length(words, 1)], 1)) end,
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

-- Anyone who already signed in before this file ran gets a profile too.
insert into public.profiles (id, display_handle, first_name, last_initial, photo_path)
select u.id,
       'student-' || left(replace(u.id::text, '-', ''), 6),
       nullif(w.words[1], ''),
       case when array_length(w.words, 1) > 1 then upper(left(w.words[array_length(w.words, 1)], 1)) end,
       coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
from auth.users u
cross join lateral (
  select regexp_split_to_array(trim(coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')), '\s+') as words
) w
where lower(u.email) like '%@kenyon.edu'
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------------------------
-- 3. Rules the app can't get around
-- ---------------------------------------------------------------------------------------------

-- Profiles: nobody can make themselves an admin.
create function private.guard_profile() returns trigger language plpgsql as $$
begin
  if current_user = 'authenticated' then
    new.is_admin := old.is_admin;
  end if;
  return new;
end $$;
create trigger guard before update on public.profiles for each row execute function private.guard_profile();

-- Listings: prices belong to the database, closed listings stay closed, and a plan locks once
-- an auction has bids or the item has turned free or sold (docs/decisions.md 2026-10-17).
create function private.guard_listing() returns trigger language plpgsql as $$
declare
  plan_changed boolean;
begin
  if current_user <> 'authenticated' then
    return new;   -- the database's own jobs (nightly price run, bids) are trusted
  end if;

  if tg_op = 'INSERT' then
    new.current_price := new.start_price;
    new.status := 'active';
    new.listed_at := now();
    new.status_changed_at := null;
    new.sold_to := null;
    new.sold_for := null;
    new.sold_at := null;
    new.view_count := 0;
    return new;
  end if;

  plan_changed := (new.format, new.start_price, new.floor_price, new.curve)
       is distinct from (old.format, old.start_price, old.floor_price, old.curve);

  if plan_changed then
    if old.status <> 'active' then
      raise exception 'The price plan is locked once an item turns free or sells';
    end if;
    if old.format = 'auction' and exists (select 1 from public.bids where listing_id = old.id) then
      raise exception 'The price plan is locked once an auction has bids';
    end if;
    new.current_price := new.start_price;   -- a new plan starts again from today
    new.listed_at := now();
  else
    new.current_price := old.current_price;
    new.listed_at := old.listed_at;
  end if;

  if new.status is distinct from old.status then
    if old.status in ('sold', 'removed', 'expired') then
      raise exception 'This listing is closed';
    end if;
    if new.status = 'expired' then
      raise exception 'Only the nightly job can expire a listing';
    end if;
    if old.status = 'free' and new.status = 'active'
       and old.status_changed_at < now() - interval '24 hours' then
      raise exception 'Undo free only works within 24 hours';
    end if;
    if new.status = 'sold' then
      if new.sold_for is null then
        raise exception 'A sale needs a price (0 for given away)';
      end if;
      if new.sold_to = old.seller_id then
        raise exception 'You can''t sell to yourself';
      end if;
      new.sold_at := now();
    else
      new.sold_to := null;
      new.sold_for := null;
      new.sold_at := null;
    end if;
    new.status_changed_at := now();
  else
    new.sold_to := old.sold_to;
    new.sold_for := old.sold_for;
    new.sold_at := old.sold_at;
    new.status_changed_at := old.status_changed_at;
  end if;

  return new;
end $$;
create trigger guard before insert or update on public.listings for each row execute function private.guard_listing();

-- Listings: price history rows and research events.
create function private.after_listing() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.price_history (listing_id, price, reason) values (new.id, new.current_price, 'start');
    perform private.log('listing_created', new.id, jsonb_build_object(
      'category', new.category, 'condition', new.condition, 'format', new.format, 'start_price', new.start_price,
      'floor_price', new.floor_price, 'curve', new.curve, 'after_end', new.after_end, 'ends_at', new.ends_at,
      'ai_used', new.ai_suggestion is not null, 'ai_suggestion', new.ai_suggestion));
    return new;
  end if;

  if new.current_price is distinct from old.current_price then
    insert into public.price_history (listing_id, price, reason)
    values (new.id, new.current_price,
            case when new.format = 'auction' then 'bid'
                 when new.listed_at <> old.listed_at then 'edit'
                 else 'nightly' end);
    perform private.log('price_changed', new.id, jsonb_build_object(
      'old_price', old.current_price, 'new_price', new.current_price,
      'scheduled', new.format = 'buy' and new.listed_at = old.listed_at));
  end if;

  if new.status is distinct from old.status then
    if new.status = 'sold' then
      perform private.log('listing_sold', new.id, jsonb_build_object(
        'final_price', new.sold_for, 'format', new.format, 'curve', new.curve,
        'hours_since_creation', round(extract(epoch from (now() - new.created_at)) / 3600, 1),
        'buyer_known', new.sold_to is not null));
    elsif new.status = 'free' then
      perform private.log('transitioned_to_free', new.id, jsonb_build_object('price_at_transition', old.current_price));
    elsif new.status = 'expired' then
      perform private.log('listing_expired', new.id, jsonb_build_object('final_price', old.current_price));
    elsif new.status = 'removed' then
      perform private.log('listing_removed', new.id, jsonb_build_object('from_status', old.status));
    elsif new.status = 'active' and old.status = 'free' then
      perform private.log('free_undone', new.id, '{}');
    end if;
  end if;
  return new;
end $$;
create trigger after_change after insert or update on public.listings for each row execute function private.after_listing();

-- Bids: auction still open, not your own listing, whole dollars at least $1 over the top bid.
create function private.check_bid() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  l   public.listings%rowtype;
  top integer;
  low integer;
begin
  select * into l from public.listings where id = new.listing_id for update;
  if not found or l.format <> 'auction' or l.status <> 'active' or l.ends_at <= now() then
    raise exception 'Bidding is closed on this listing';
  end if;
  if new.bidder_id = l.seller_id then
    raise exception 'You can''t bid on your own listing';
  end if;
  if public.is_blocked(new.bidder_id, l.seller_id) then
    raise exception 'You can''t bid on this listing';
  end if;
  select max(amount) into top from public.bids where listing_id = l.id;
  low := coalesce(top + 1, l.start_price);
  if new.amount < low then
    raise exception 'Bids must be at least $%', low;
  end if;
  new.created_at := now();
  update public.listings set current_price = new.amount where id = l.id;
  perform private.log('bid_placed', l.id, jsonb_build_object('amount', new.amount, 'bid_number', (select count(*) from public.bids where listing_id = l.id) + 1));
  return new;
end $$;
create trigger check_bid before insert on public.bids for each row execute function private.check_bid();

-- Messages: log that one was sent (never the content).
create function private.after_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  t public.threads%rowtype;
begin
  select * into t from public.threads where id = new.thread_id;
  perform private.log('message_sent', t.listing_id, jsonb_build_object(
    'thread_id', t.id, 'from_role', case when new.sender_id = t.seller_id then 'seller' else 'buyer' end));
  return new;
end $$;
create trigger after_insert after insert on public.messages for each row execute function private.after_message();

-- Ratings: only the buyer and seller of a completed sale, within 14 days. Replies: once, by the rated person.
create function private.check_rating() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  l public.listings%rowtype;
begin
  if tg_op = 'UPDATE' then
    if old.reply_body is not null then
      raise exception 'You''ve already replied to this review';
    end if;
    new.reply_at := now();
    perform private.log('review_replied', new.listing_id, jsonb_build_object('length', char_length(new.reply_body)));
    return new;
  end if;

  select * into l from public.listings where id = new.listing_id;
  if not found or l.status <> 'sold' or l.sold_to is null then
    raise exception 'You can only rate a completed sale';
  end if;
  if now() > l.sold_at + interval '14 days' then
    raise exception 'Ratings close 14 days after the sale';
  end if;
  if new.from_id = l.seller_id and new.to_id = l.sold_to then
    new.to_role := 'buyer';
  elsif new.from_id = l.sold_to and new.to_id = l.seller_id then
    new.to_role := 'seller';
  else
    raise exception 'Only the buyer and seller can rate this sale';
  end if;
  new.reply_body := null;
  new.reply_at := null;
  new.created_at := now();
  perform private.log('rating_submitted', l.id, jsonb_build_object(
    'stars', new.stars, 'tags', new.tags, 'has_text', new.body <> '', 'text_length', char_length(new.body),
    'rated_role', new.to_role, 'sale_price', l.sold_for,
    'hours_since_sale', round(extract(epoch from (now() - l.sold_at)) / 3600, 1)));
  return new;
end $$;
create trigger check_rating before insert or update on public.ratings for each row execute function private.check_rating();

create function private.after_report() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log('review_reported', null, jsonb_build_object('reason', new.reason));
  return new;
end $$;
create trigger after_insert after insert on public.review_reports for each row execute function private.after_report();

create function private.after_block() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log(case when tg_op = 'INSERT' then 'user_blocked' else 'user_unblocked' end, null, '{}');
  return null;
end $$;
create trigger after_change after insert or delete on public.blocks for each row execute function private.after_block();

-- ---------------------------------------------------------------------------------------------
-- 4. Functions the app calls
-- ---------------------------------------------------------------------------------------------

-- Count a view (not the seller's own) and log it with the price at that moment.
create function public.record_view(listing uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  l public.listings%rowtype;
begin
  select * into l from public.listings where id = listing;
  if not found or l.status = 'removed' or l.seller_id = auth.uid() then
    return;
  end if;
  update public.listings set view_count = view_count + 1 where id = listing;
  perform private.log('listing_viewed', listing, jsonb_build_object('price_at_view', l.current_price, 'status', l.status));
end $$;

-- Log an event only the app knows about (profile_viewed, profile_updated, item_saved, ...).
create function public.log_event(kind text, listing uuid default null, payload jsonb default '{}') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    return;
  end if;
  if kind not in ('profile_viewed', 'profile_updated', 'item_saved', 'item_unsaved', 'search_run') then
    raise exception 'Unknown event type %', kind;
  end if;
  perform private.log(kind, listing, payload);
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.record_view(uuid) from public, anon;
revoke execute on function public.log_event(text, uuid, jsonb) from public, anon;
grant execute on function public.record_view(uuid) to authenticated;
grant execute on function public.log_event(text, uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------------------------
-- 5. Row level security: who can read and write what
-- ---------------------------------------------------------------------------------------------

alter table public.profiles       enable row level security;
alter table public.listings       enable row level security;
alter table public.listing_photos enable row level security;
alter table public.bids           enable row level security;
alter table public.threads        enable row level security;
alter table public.messages       enable row level security;
alter table public.ratings        enable row level security;
alter table public.review_reports enable row level security;
alter table public.blocks         enable row level security;
alter table public.price_history  enable row level security;
alter table public.events         enable row level security;

-- Column-level limits: the app may only change these columns.
revoke insert, update on public.profiles from anon, authenticated;
grant update (display_handle, first_name, photo_mode, photo_path, class_year, dorm, bio, consented_at)
  on public.profiles to authenticated;

revoke update on public.listings from anon, authenticated;
grant update (title, description, category, condition, pickup, format, start_price, floor_price, curve,
              after_end, ends_at, status, sold_to, sold_for)
  on public.listings to authenticated;

revoke update on public.threads from anon, authenticated;
grant update (buyer_read_at, seller_read_at) on public.threads to authenticated;

revoke update on public.ratings from anon, authenticated;
grant update (reply_body) on public.ratings to authenticated;

revoke insert, update, delete on public.price_history, public.events from anon, authenticated;

-- profiles: signed-in students can see each other's public profile; you edit only your own.
create policy "read profiles" on public.profiles for select to authenticated using (true);
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- listings: everyone (even signed out, for the home page) sees live listings, except between
-- people who blocked each other. Sellers see all of their own and change only their own.
create policy "read listings" on public.listings for select to anon, authenticated
  using (
    seller_id = (select auth.uid())
    or sold_to = (select auth.uid())
    or (status in ('active', 'free', 'sold') and not public.is_blocked(seller_id, (select auth.uid())))
  );
create policy "create own listing" on public.listings for insert to authenticated
  with check (seller_id = (select auth.uid()));
create policy "edit own listing" on public.listings for update to authenticated
  using (seller_id = (select auth.uid())) with check (seller_id = (select auth.uid()));
-- No delete policy: Remove sets status to 'removed' and the row stays (Build Plan step 33).

-- listing_photos: visible when the listing is; only the seller adds or removes them.
create policy "read photos" on public.listing_photos for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "seller adds photos" on public.listing_photos for insert to authenticated
  with check (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())));
create policy "seller changes photos" on public.listing_photos for update to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())));
create policy "seller removes photos" on public.listing_photos for delete to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid())));

-- bids: signed-in students see bids on listings they can see; you bid only as yourself.
create policy "read bids" on public.bids for select to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "place own bid" on public.bids for insert to authenticated
  with check (bidder_id = (select auth.uid()));

-- threads: only the buyer and seller see a conversation. A buyer starts one with the listing's seller.
create policy "read own threads" on public.threads for select to authenticated
  using ((select auth.uid()) in (buyer_id, seller_id));
create policy "start thread" on public.threads for insert to authenticated
  with check (
    buyer_id = (select auth.uid())
    and seller_id = (select l.seller_id from public.listings l where l.id = listing_id)
    and not public.is_blocked(buyer_id, seller_id)
  );
create policy "mark thread read" on public.threads for update to authenticated
  using ((select auth.uid()) in (buyer_id, seller_id));

-- messages: only the two people in the thread, and not once either has blocked the other.
create policy "read own messages" on public.messages for select to authenticated
  using (exists (select 1 from public.threads t where t.id = thread_id and (select auth.uid()) in (t.buyer_id, t.seller_id)));
create policy "send message" on public.messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.threads t
      where t.id = thread_id
        and (select auth.uid()) in (t.buyer_id, t.seller_id)
        and not public.is_blocked(t.buyer_id, t.seller_id)
    )
  );

-- ratings: public to signed-in students. You rate as yourself; the rated person replies.
create policy "read ratings" on public.ratings for select to authenticated using (true);
create policy "rate as yourself" on public.ratings for insert to authenticated
  with check (from_id = (select auth.uid()));
create policy "reply to your review" on public.ratings for update to authenticated
  using (to_id = (select auth.uid())) with check (to_id = (select auth.uid()));

-- review_reports: anyone but the author can report; you see only your own reports, admins see all.
create policy "report a review" on public.review_reports for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and exists (select 1 from public.ratings r where r.id = rating_id and r.from_id <> (select auth.uid()))
  );
create policy "read reports" on public.review_reports for select to authenticated
  using (
    reporter_id = (select auth.uid())
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin)
  );

-- blocks: private to the person who blocked. The blocked person isn't told.
create policy "read own blocks" on public.blocks for select to authenticated
  using (blocker_id = (select auth.uid()));
create policy "block" on public.blocks for insert to authenticated
  with check (blocker_id = (select auth.uid()));
create policy "unblock" on public.blocks for delete to authenticated
  using (blocker_id = (select auth.uid()));

-- price_history: readable wherever the listing is (for the price chart). Written only by the database.
create policy "read price history" on public.price_history for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));

-- events: admins only (you, for the export). Written only by the database.
create policy "admins read events" on public.events for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin));

-- ---------------------------------------------------------------------------------------------
-- 6. Photo storage: two public buckets; you can only upload into a folder named after your user id
-- ---------------------------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-photos', 'listing-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars',        'avatars',        true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id in ('listing-photos', 'avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "replace own photos" on storage.objects for update to authenticated
  using (bucket_id in ('listing-photos', 'avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id in ('listing-photos', 'avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------------------------------------
-- 7. Live updates: new messages and bids show up without a refresh
-- ---------------------------------------------------------------------------------------------

alter publication supabase_realtime add table public.messages, public.bids;
