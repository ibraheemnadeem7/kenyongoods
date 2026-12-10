"use client";

import { useState } from "react";

import { ui } from "@/components/v8/ui";
import { authMessage } from "@/lib/auth/messages";
import { isKenyonEmail, tidyEmail } from "@/lib/kenyon/options";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

import { V9CodeInput } from "./v9-code-input";
import { fieldInput, V9Field } from "./v9-field";
import { V9PasswordInput } from "./v9-password-input";

const MIN_PASSWORD = 8;

// Forgot password, in two steps without leaving the pop-up: 1. your Kenyon email -> we email a code (and a link);
// 2. the code and a new password -> signed in. Also how people who used to sign in with Google set a password.
export function V9ForgotPassword({
  email,
  setEmail,
  onDone,
  onBack,
}: {
  email: string;
  setEmail: (v: string) => void;
  onDone: () => void;
  onBack: () => void;
}) {
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const addr = tidyEmail(email);
    setEmail(addr);
    if (!isKenyonEmail(addr)) return setError("Use your @kenyon.edu email.");
    if (!supabaseConfigured) return setError("Sign-in isn't switched on yet. It goes live once Supabase is connected.");
    setBusy(true);
    const { error: err } = await createClient().auth.resetPasswordForEmail(addr, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);
    if (err) return setError(authMessage(err));
    setSent(true);
  }

  async function reset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (code.length < 6) return setError("Enter the code from the email.");
    if (password.length < MIN_PASSWORD || !/[a-z]/i.test(password) || !/\d/.test(password))
      return setError(`New password: at least ${MIN_PASSWORD} characters, with a letter and a number.`);
    setBusy(true);
    const supabase = createClient();
    const { error: codeErr } = await supabase.auth.verifyOtp({ email, token: code, type: "recovery" });
    if (codeErr) {
      setBusy(false);
      return setError(authMessage(codeErr));
    }
    const { error: pwErr } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (pwErr) return setError(authMessage(pwErr));
    onDone();
  }

  const alert = error ? (
    <p role="alert" className="rounded-km-input bg-km-promo px-4 py-3 text-[14px] font-medium text-km-ink">
      {error}
    </p>
  ) : null;

  if (!sent) {
    return (
      <form onSubmit={send} noValidate className="space-y-4">
        <p className="text-[15px] leading-6 text-km-text-2">Enter your Kenyon email and we&rsquo;ll send you a code to set a new password.</p>
        <V9Field id="forgot-email" label="Kenyon email">
          <input id="forgot-email" type="email" inputMode="email" autoComplete="username" placeholder="you@kenyon.edu" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldInput} />
        </V9Field>
        {alert}
        <button type="submit" disabled={busy} className={ui.primaryBar.replace("h-14", "h-12")}>
          {busy ? "Sending…" : "Send code"}
        </button>
        <button type="button" onClick={onBack} className={`text-[14px] ${ui.textLink}`}>
          Back to sign in
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={reset} noValidate className="space-y-4">
      <p className="rounded-km-input bg-(--w-tint) p-4 text-[15px] leading-6">
        If <strong className="break-all">{email}</strong> has an account, a code is on its way. It can take a minute, and may land in Spam or Quarantine.
      </p>
      <V9Field id="forgot-code" label="Code from the email">
        <V9CodeInput id="forgot-code" value={code} onChange={setCode} />
      </V9Field>
      <V9Field id="forgot-password" label="New password" hint={`At least ${MIN_PASSWORD} characters, with a letter and a number.`}>
        <V9PasswordInput id="forgot-password" value={password} onChange={setPassword} autoComplete="new-password" describedBy="forgot-password-hint" />
      </V9Field>
      {alert}
      <button type="submit" disabled={busy} className={ui.primaryBar.replace("h-14", "h-12")}>
        {busy ? "Saving…" : "Save password and sign in"}
      </button>
      <button type="button" onClick={() => setSent(false)} className={`text-[14px] ${ui.textLink}`}>
        Use a different email
      </button>
    </form>
  );
}
