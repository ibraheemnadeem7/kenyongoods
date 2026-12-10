// The preset avatars someone can pick instead of a photo (public/avatars, made with DiceBear, CC0; see
// public/avatars/LICENSE.txt). Saved as the file's path. Keep in step with supabase/migrations/0003.

export const avatarChoices: { path: string; label: string }[] = [
  ...Array.from({ length: 12 }, (_, i) => ({ path: `/avatars/person-${String(i + 1).padStart(2, "0")}.svg`, label: `Drawn person ${i + 1}` })),
  ...Array.from({ length: 4 }, (_, i) => ({ path: `/avatars/shape-${String(i + 1).padStart(2, "0")}.svg`, label: `Smiling shape ${i + 1}` })),
];

export const isAvatarPath = (p: string | null | undefined): boolean => !!p && /^\/avatars\/(person|shape)-\d{2}\.svg$/.test(p);

// Everyone's default avatar until they pick another or add a photo (2026-11-08): one of the 16, chosen from their id
// so it's always the same for the same person, and others see the same one you do.
export function avatarFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return avatarChoices[h % avatarChoices.length].path;
}
