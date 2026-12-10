-- Book requests (2026-11-30, docs/decisions.md). A student who can't find a book asks for it; everyone signed in
-- sees the list under Books ("Requested books") and can add "I need this too", so sellers see what's wanted.
-- Only Kenyon accounts have profiles (0001), so the foreign keys keep this Kenyon-only. Research events are written
-- here by triggers: book_requested, book_request_voted, book_request_unvoted, book_request_removed.

create table public.book_requests (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title        text not null check (char_length(btrim(title)) between 2 and 120),
  course       text check (course is null or char_length(btrim(course)) between 1 and 20),
  note         text check (note is null or char_length(note) <= 140),
  created_at   timestamptz not null default now()
);

create table public.book_request_votes (
  request_id uuid not null references public.book_requests (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

create index on public.book_requests (created_at desc);

alter table public.book_requests      enable row level security;
alter table public.book_request_votes enable row level security;

create policy "read book requests" on public.book_requests for select to authenticated using (true);
create policy "request a book" on public.book_requests for insert to authenticated
  with check (requester_id = (select auth.uid()));
create policy "remove own request" on public.book_requests for delete to authenticated
  using (requester_id = (select auth.uid()));

create policy "read book request votes" on public.book_request_votes for select to authenticated using (true);
create policy "need this too" on public.book_request_votes for insert to authenticated
  with check (user_id = (select auth.uid())
    and not exists (select 1 from public.book_requests r where r.id = request_id and r.requester_id = (select auth.uid())));
create policy "take back need" on public.book_request_votes for delete to authenticated
  using (user_id = (select auth.uid()));

-- Research log (anonymous, through private.log from 0001).
create function private.log_book_request() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'book_requests' then
    if tg_op = 'INSERT' then
      perform private.log('book_requested', null, jsonb_build_object('request', new.id, 'course', new.course, 'has_note', new.note is not null));
    else
      perform private.log('book_request_removed', null, jsonb_build_object('request', old.id, 'course', old.course));
    end if;
  else
    if tg_op = 'INSERT' then
      perform private.log('book_request_voted', null, jsonb_build_object('request', new.request_id));
    else
      perform private.log('book_request_unvoted', null, jsonb_build_object('request', old.request_id));
    end if;
  end if;
  return null;
end $$;

create trigger log after insert or delete on public.book_requests for each row execute function private.log_book_request();
create trigger log after insert or delete on public.book_request_votes for each row execute function private.log_book_request();
