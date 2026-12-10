-- Email and password accounts instead of Google sign-in (docs/decisions.md 2026-12-08).
-- People now create an account on KenyonGoods with their first name, last name, @kenyon.edu email, password, dorm,
-- class year, majors, minors and concentrations. The sign-up form sends those as the new user's metadata, and the
-- trigger below copies them into public.profiles.
--
-- Privacy: only the first name and the last initial go into profiles (which every signed-in student can read). The
-- full last name stays in the private account record (auth.users.raw_user_meta_data), as before with Google.
--
-- How to run: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run. Run it once.

-- 1. New profile columns. Empty lists for everyone who joined before this.
alter table public.profiles
  add column majors         text[] not null default '{}' check (cardinality(majors) <= 4),
  add column minors         text[] not null default '{}' check (cardinality(minors) <= 4),
  add column concentrations text[] not null default '{}' check (cardinality(concentrations) <= 4);

alter table public.profiles add constraint profiles_dorm_length check (char_length(dorm) <= 40);

-- 2. Reads a list from the sign-up metadata: only if it really is a list, trimmed, blanks dropped, each entry at most
--    60 characters, at most `max_items` entries, no repeats.
create function private.text_list(j jsonb, max_items int) returns text[]
language sql immutable set search_path = '' as $$
  select coalesce(
    (select array_agg(v order by first_pos)
     from (
       select left(trim(e.value), 60) as v, min(e.ord) as first_pos
       from jsonb_array_elements_text(case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end)
            with ordinality as e(value, ord)
       where trim(e.value) <> ''
       group by left(trim(e.value), 60)
       order by min(e.ord)
       limit max_items
     ) picked),
    '{}'::text[]);
$$;

-- 3. The new-account trigger (replaces the one from 0001). Still the real Kenyon-only guard: the form checks for
--    @kenyon.edu too, but only this can't be skipped. Google-style metadata (full_name, avatar_url) still works, so
--    anyone who signed in with Google before keeps working.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta   jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  words  text[];
  first  text;
  last   text;
  yr     int;
  handle text;
  tries  int := 0;
begin
  if lower(coalesce(new.email, '')) not like '%@kenyon.edu' then
    raise exception 'KenyonGoods is only for @kenyon.edu accounts';
  end if;

  -- Name: the sign-up form's first_name / last_name, otherwise a Google full_name.
  first := nullif(left(trim(coalesce(meta ->> 'first_name', '')), 40), '');
  last  := nullif(trim(coalesce(meta ->> 'last_name', '')), '');
  if first is null then
    words := regexp_split_to_array(trim(coalesce(meta ->> 'full_name', meta ->> 'name', '')), '\s+');
    first := nullif(left(words[1], 40), '');
    if array_length(words, 1) > 1 then last := words[array_length(words, 1)]; end if;
  end if;

  -- Class year: only a plain number in the allowed range.
  if coalesce(meta ->> 'class_year', '') ~ '^\d{4}$' then
    yr := (meta ->> 'class_year')::int;
    if yr not between 2020 and 2035 then yr := null; end if;
  end if;

  loop
    handle := 'student-' || lpad(floor(random() * 10000)::text, 4, '0');
    exit when not exists (select 1 from public.profiles where display_handle = handle) or tries > 20;
    tries := tries + 1;
  end loop;

  insert into public.profiles (id, display_handle, first_name, last_initial, photo_path, class_year, dorm, majors, minors, concentrations)
  values (
    new.id,
    handle,
    first,
    upper(left(last, 1)),
    coalesce(meta ->> 'avatar_url', meta ->> 'picture'),
    yr,
    nullif(left(trim(coalesce(meta ->> 'dorm', '')), 40), ''),
    private.text_list(meta -> 'majors', 4),
    private.text_list(meta -> 'minors', 4),
    private.text_list(meta -> 'concentrations', 4)
  );
  return new;
end $$;

-- The trigger itself (on_auth_user_created, from 0001) already calls private.handle_new_user(), so it picks up the
-- new version without being recreated.
