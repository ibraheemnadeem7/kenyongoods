-- Everyone gets a drawn avatar by default (2026-11-08). New accounts start with photo_mode 'none', which the app
-- shows as that person's default avatar (picked from their id, public/avatars). Their Google photo is still saved in
-- photo_path, so "Use my Google photo" on Edit profile keeps working. Existing accounts keep what they have.

alter table public.profiles alter column photo_mode set default 'none';
