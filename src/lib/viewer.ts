import { redirect } from "next/navigation";

import { supabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";

// Who's signed in (their email), or null.
export async function viewerEmail(): Promise<string | null> {
  if (!supabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? null;
}

// Who's signed in, with the name (and, for older Google accounts, the photo) from their account's user_metadata.
// Name is split into first name and last initial (masked identities, docs/mvp.md week 8).
export async function viewerInfo(): Promise<{ email: string | null; google: { firstName: string | null; lastInitial: string | null; photo: string | null } }> {
  const none = { firstName: null, lastInitial: null, photo: null };
  if (!supabaseConfigured) return { email: null, google: none };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  if (!u) return { email: null, google: none };
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const text = (k: string) => (typeof meta[k] === "string" ? (meta[k] as string).trim() : "");
  // Email accounts (2026-12-08) store first_name and last_name; older Google accounts have full_name.
  const words = (text("full_name") || text("name")).split(/\s+/).filter(Boolean);
  const first = text("first_name") || words[0] || null;
  const last = text("last_name") || (words.length > 1 ? words[words.length - 1] : "");
  const photo = text("avatar_url") || text("picture");
  return {
    email: u.email ?? null,
    google: {
      firstName: first,
      lastInitial: last ? last.charAt(0).toUpperCase() : null,
      photo: photo.startsWith("https://") ? photo : null,
    },
  };
}

// Pages that need sign-in call this with their own address. While developing (npm run dev) they also open
// without sign-in, so they can be checked without an account; the app layout then shows a
// "preview" note. Built and deployed (npm run build), signed-out people always go to /login?next=<page>.
export async function requireViewer(next: string): Promise<string | null> {
  const email = await viewerEmail();
  if (!email && process.env.NODE_ENV !== "development") redirect(`/login?next=${encodeURIComponent(next)}`);
  return email;
}
