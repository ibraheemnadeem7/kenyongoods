// Shared helpers for turning Supabase rows into what the app shows.

export type ProfileName = { first_name: string | null; last_initial: string | null } | null;

// "Maya R." (first name + last initial, docs/mvp.md week 8 masked identities). People whose profile you can't read
// (signed out) show as "Kenyon student".
export function nameOf(p: ProfileName): string {
  const first = p?.first_name?.trim();
  if (!first) return "Kenyon student";
  return p?.last_initial ? `${first} ${p.last_initial}.` : first;
}

// Turn a JPEG/PNG data URL from the forms into something Storage can upload.
export async function blobOf(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}

// A short random suffix for upload file names, so a replaced photo never reuses a cached URL.
export const fileTag = () => Math.random().toString(36).slice(2, 8);

// Database errors come back as "message" text raised by the triggers in supabase/migrations; anything else
// (network, unexpected) gets a plain fallback.
export function errorText(e: { message?: string } | null | undefined, fallback = "That didn't go through. Check your connection and try again."): string {
  const m = e?.message?.trim();
  if (!m) return fallback;
  if (/row-level security|permission denied|violates|JWT|fetch/i.test(m)) return fallback;
  return /[.!?]$/.test(m) ? m : `${m}.`;
}
