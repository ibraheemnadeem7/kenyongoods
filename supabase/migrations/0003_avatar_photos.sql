-- Preset avatars (2026-11-08): people who don't want to use a photo can pick one of the drawn avatars in
-- public/avatars instead. Stored as photo_mode 'avatar' with photo_path set to the file's path, and the path is
-- checked so it can only point at one of those files.

alter table public.profiles drop constraint if exists profiles_photo_mode_check;
alter table public.profiles
  add constraint profiles_photo_mode_check check (photo_mode in ('google', 'upload', 'none', 'avatar'));

alter table public.profiles
  add constraint profiles_avatar_path_check check (photo_mode <> 'avatar' or photo_path ~ '^/avatars/(person|shape)-[0-9]{2}\.svg$');
