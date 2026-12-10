"use client";

import { useState } from "react";

import { ui } from "@/components/v8/ui";
import { authMessage } from "@/lib/auth/messages";
import { isKenyonEmail, tidyEmail } from "@/lib/kenyon/options";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

import { fieldInput, V9Field } from "./v9-field";
import { V9PasswordInput } from "./v9-password-input";

// Sign in with a KenyonGoods account: Kenyon email and password. An account whose email was never confirmed gets a
// fresh code and goes to the code step (onUnconfirmed).
export function V9SignInForm({
  email,
  setEmail,
  next,
  onDone,
  onForgot,
  onUnconfirmed,
}: {
  email: string;
  setEmail: (v: string) => void;
  next: string;
  onDone: () => void;
  onForgot: () => void;
  onUnconfirmed: (email: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const addr = tidyEmail(email);
    setEmail(addr);
    if (!isKenyonEmail(addr)) return setEmailError("Use your @kenyon.edu email.");
    setEmailError(null);
    if (!password) return setError("Enter your password.");
    if (!supabaseConfigured) return setError("Sign-in isn't switched on yet. It goes live once Supabase is connected.");

    setBusy(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({ email: addr, password });
    if (!err) return onDone();

    if (err.code === "email_not_confirmed" || /not confirmed/i.test(err.message)) {
      await supabase.auth.resend({
        type: "signup",
        email: addr,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      setBusy(false);
      return onUnconfirmed(addr);
    }
    setBusy(false);
    setError(authMessage(err));
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <V9Field id="signin-email" label="Kenyon email" error={emailError}>
        <input
          id="signin-email"
          type="email"
          inputMode="email"
          autoComplete="username"
          placeholder="you@kenyon.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!emailError || undefined}
          aria-describedby={emailError ? "signin-email-error" : undefined}
          className={fieldInput}
        />
      </V9Field>
      <V9Field id="signin-password" label="Password">
        <V9PasswordInput id="signin-password" value={password} onChange={setPassword} autoComplete="current-password" />
      </V9Field>
      <div className="-mt-1 flex justify-end">
        <button type="button" onClick={onForgot} className={`text-[14px] ${ui.textLink} text-(--w-link)`}>
          Forgot password?
        </button>
      </div>
      {error ? (
        <p role="alert" className="rounded-km-input bg-km-promo px-4 py-3 text-[14px] font-medium text-km-ink">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className={ui.primaryBar.replace("h-14", "h-12")}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
