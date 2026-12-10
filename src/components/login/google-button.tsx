"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

type State = "idle" | "busy" | "off" | "error";

const notes: Record<State, string> = {
  idle: "",
  busy: "",
  off: "Sign-in isn't switched on yet. It goes live once Supabase is connected.",
  error: "Couldn't open Google sign-in. Try again in a moment.",
};

// The one sign-in button: Google, Kenyon accounts only. `hd` makes Google offer only @kenyon.edu accounts;
// the real block on other emails is the database rule in Build Plan step 25 (hd alone can be bypassed).
// Google's sign-in branding guidelines ask for their official "G" mark on this button; add their asset before launch.
export function GoogleButton({ next }: { next: string }) {
  const [state, setState] = useState<State>("idle");

  async function signIn() {
    if (!supabaseConfigured) return setState("off");
    setState("busy");
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { hd: "kenyon.edu", prompt: "select_account" },
      },
    });
    if (error) setState("error"); // on success the browser is already on its way to Google
  }

  return (
    <>
      <button
        type="button"
        onClick={signIn}
        disabled={state === "busy"}
        className="mt-8 flex h-12 w-full items-center justify-center rounded-full bg-plum px-6 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:opacity-70"
      >
        {state === "busy" ? "Opening Google…" : "Continue with Google"}
      </button>
      <p className="mt-3 text-[14px] text-[#5c566b]">
        Use your Kenyon Google account. Personal Gmail accounts won&rsquo;t work.
      </p>
      <p role="status" aria-live="polite" className="text-[13px] font-medium text-[#5b21b6] empty:hidden [&:not(:empty)]:mt-3 [&:not(:empty)]:rounded-xl [&:not(:empty)]:bg-[#ede5ff] [&:not(:empty)]:px-3.5 [&:not(:empty)]:py-2.5">
        {notes[state]}
      </p>
    </>
  );
}
