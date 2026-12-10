-- Place in line (docs/decisions.md 2026-12-09): everyone who messages about a listing gets a number, in the order of
-- their first message: #1 messaged first. Sellers see every buyer's number and use it to answer in order; each
-- buyer sees only their own number ("You're #2 in line"), never who else is in line. When the item is sold or given
-- away, everyone else in line gets an automatic note in their conversation.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run. Run it once.

-- 1. Automatic notes (the "this item has been sold" message) are marked, so the app can show them differently and
--    the research log can tell them apart from messages people typed.
alter table public.messages add column automatic boolean not null default false;

-- Only the database writes automatic notes: people can't send one themselves (same rule as 0001 plus that).
drop policy "send message" on public.messages;
create policy "send message" on public.messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and not automatic
    and exists (
      select 1 from public.threads t
      where t.id = thread_id
        and (select auth.uid()) in (t.buyer_id, t.seller_id)
        and not public.is_blocked(t.buyer_id, t.seller_id)
    )
  );

-- 2. Your place in line for each of your conversations (as buyer or seller). The line is everyone who has sent the
--    seller at least one message about the listing, ordered by that first message; blocked pairs drop out and
--    everyone behind moves up. Runs as the owner so it can count the other buyers, but only returns rows for
--    conversations you're in, so a buyer learns their own number and nothing about anyone else.
create function public.line_positions()
returns table (thread_id uuid, listing_id uuid, place int, line_size int)
language sql stable security definer set search_path = '' as $$
  with mine as (
    select distinct t.listing_id
    from public.threads t
    where (select auth.uid()) in (t.buyer_id, t.seller_id)
  ),
  firsts as (
    select t.id, t.listing_id, t.buyer_id, t.seller_id,
           (select min(m.created_at) from public.messages m
             where m.thread_id = t.id and m.sender_id = t.buyer_id and not m.automatic) as first_at
    from public.threads t
    join mine on mine.listing_id = t.listing_id
  ),
  ranked as (
    select f.*,
           row_number() over (partition by f.listing_id order by f.first_at, f.id) as place,
           count(*) over (partition by f.listing_id) as line_size
    from firsts f
    where f.first_at is not null and not public.is_blocked(f.buyer_id, f.seller_id)
  )
  select r.id, r.listing_id, r.place::int, r.line_size::int
  from ranked r
  where (select auth.uid()) in (r.buyer_id, r.seller_id);
$$;

revoke execute on function public.line_positions() from public, anon;
grant execute on function public.line_positions() to authenticated;

-- 3. Research log: when someone sends a message, also record whether it was automatic and, when the seller writes,
--    that buyer's place in line at that moment (do sellers answer #1 first?). Replaces the function from 0001.
create or replace function private.after_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  t public.threads%rowtype;
  buyer_first timestamptz;
  place int;
begin
  select * into t from public.threads where id = new.thread_id;
  if new.sender_id = t.seller_id and not new.automatic then
    select min(m.created_at) into buyer_first
    from public.messages m where m.thread_id = t.id and m.sender_id = t.buyer_id and not m.automatic;
    if buyer_first is not null then
      select 1 + count(*) into place
      from public.threads o
      where o.listing_id = t.listing_id and o.id <> t.id
        and not public.is_blocked(o.buyer_id, o.seller_id)
        and (select min(m.created_at) from public.messages m
              where m.thread_id = o.id and m.sender_id = o.buyer_id and not m.automatic) < buyer_first;
    end if;
  end if;
  perform private.log('message_sent', t.listing_id, jsonb_build_object(
    'thread_id', t.id,
    'from_role', case when new.sender_id = t.seller_id then 'seller' else 'buyer' end,
    'automatic', new.automatic,
    'buyer_place', place));
  return new;
end $$;

-- 4. Sold or given away: everyone else who messaged about it gets an automatic note from the seller, so nobody is
--    left waiting. Skips the person it went to and anyone blocked either way.
create function private.notify_line() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'sold' and old.status is distinct from 'sold' then
    insert into public.messages (thread_id, sender_id, body, automatic)
    select t.id, t.seller_id,
           case when coalesce(new.sold_for, 0) = 0
                then 'Automatic note: this item has been given away. Thanks for your interest!'
                else 'Automatic note: this item has been sold. Thanks for your interest!' end,
           true
    from public.threads t
    where t.listing_id = new.id
      and t.buyer_id is distinct from new.sold_to
      and not public.is_blocked(t.buyer_id, t.seller_id)
      and exists (select 1 from public.messages m where m.thread_id = t.id and m.sender_id = t.buyer_id and not m.automatic);
  end if;
  return new;
end $$;

create trigger notify_line after update on public.listings for each row execute function private.notify_line();
