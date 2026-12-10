-- Kenyon Market: the price and ending job (Build Plan Phase 7), and Undo free.
--
-- 1. private.settle_listings() runs every 15 minutes (pg_cron) and:
--    - closes auctions that have ended: sold to the top bidder, or (no bids) free / taken down as the seller chose;
--    - ends Buy now listings past their end date: free, or taken down ("expired");
--    - sets each Buy now listing's price to its curve at the latest 3:00 a.m. (Gambier time) run, whole dollars,
--      never below the lowest price; a listing that reaches its lowest price turns free if the seller chose that.
--    Prices only move at the 3:00 boundary, so each listing gets at most one price change a day.
-- 2. Undo free (within 24 hours) may restart the price plan, which 0001's guard refused.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.

-- docs/mvp.md 4.2 curves. t = fraction of the listing window elapsed, p0 = start price, f = floor.
create function private.curve_price(curve text, p0 numeric, f numeric, t numeric) returns numeric
language sql immutable as $$
  select case
    when curve = 'fixed' then p0
    when curve = 'hold' then case when least(greatest(t, 0), 1) < 0.75 then p0
                                  else p0 - (p0 - f) * ((least(greatest(t, 0), 1) - 0.75) / 0.25) end
    when curve = 'moderate' then p0 - (p0 - f) * least(greatest(t, 0), 1)
    else f + (p0 - f) * exp(-3 * least(greatest(t, 0), 1))
  end;
$$;

-- The latest 3:00 a.m. in Gambier (America/New_York) at or before `at`.
create function private.last_run(at timestamptz) returns timestamptz
language sql stable as $$
  select case when local_run <= (at at time zone 'America/New_York')
              then local_run at time zone 'America/New_York'
              else (local_run - interval '1 day') at time zone 'America/New_York' end
  from (select date_trunc('day', at at time zone 'America/New_York') + interval '3 hours' as local_run) r;
$$;

create function private.settle_listings() returns void
language plpgsql security definer set search_path = '' as $$
declare
  l      public.listings%rowtype;
  top    public.bids%rowtype;
  run    timestamptz := private.last_run(now());
  lowest integer;
  price  integer;
begin
  -- Auctions that have ended.
  for l in select * from public.listings where status = 'active' and format = 'auction' and ends_at <= now() for update loop
    select * into top from public.bids where listing_id = l.id order by amount desc, created_at limit 1;
    if found then
      update public.listings
         set status = 'sold', sold_to = top.bidder_id, sold_for = top.amount, sold_at = now(),
             status_changed_at = now(), current_price = top.amount
       where id = l.id;
    elsif l.after_end = 'free' then
      update public.listings set status = 'free', status_changed_at = now() where id = l.id;
    else
      update public.listings set status = 'expired', status_changed_at = now() where id = l.id;
    end if;
  end loop;

  -- Buy now listings past their end date.
  update public.listings set status = 'free', status_changed_at = now()
   where status = 'active' and format = 'buy' and ends_at <= now() and after_end = 'free';
  update public.listings set status = 'expired', status_changed_at = now()
   where status = 'active' and format = 'buy' and ends_at <= now() and after_end = 'remove';

  -- Buy now prices at the latest 3:00 run.
  for l in select * from public.listings where status = 'active' and format = 'buy' and curve <> 'fixed' for update loop
    lowest := case when l.after_end = 'remove' then greatest(1, l.floor_price) else l.floor_price end;
    price := greatest(lowest, round(private.curve_price(
               l.curve, l.start_price, l.floor_price,
               extract(epoch from (run - l.listed_at)) / nullif(extract(epoch from (l.ends_at - l.listed_at)), 0))));
    if l.after_end = 'free' and price <= l.floor_price and run >= l.listed_at then
      update public.listings set status = 'free', status_changed_at = now() where id = l.id;
    elsif price <> l.current_price then
      update public.listings set current_price = price where id = l.id;
    end if;
  end loop;
end $$;

revoke execute on function private.settle_listings() from public, anon, authenticated;

-- Undo free: going back from free to active within 24 hours may restart the price plan.
create or replace function private.guard_listing() returns trigger language plpgsql as $$
declare
  plan_changed boolean;
  undoing_free boolean;
begin
  if current_user <> 'authenticated' then
    return new;   -- the database's own jobs (price run, bids) are trusted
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

  undoing_free := old.status = 'free' and new.status = 'active';
  plan_changed := (new.format, new.start_price, new.floor_price, new.curve)
       is distinct from (old.format, old.start_price, old.floor_price, old.curve);

  if plan_changed or undoing_free then
    if old.status <> 'active' and not undoing_free then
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
      raise exception 'Only the price job can expire a listing';
    end if;
    if undoing_free and old.status_changed_at < now() - interval '24 hours' then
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

-- Run it every 15 minutes.
create extension if not exists pg_cron;
select cron.schedule('settle-listings', '*/15 * * * *', 'select private.settle_listings()');
