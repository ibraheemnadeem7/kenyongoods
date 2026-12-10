"use client";

import { MailCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { ui } from "@/components/v8/ui";
import { authMessage } from "@/lib/auth/messages";
import { createClient } from "@/lib/supabase/client";

import { V9CodeInput } from "./v9-code-input";
import { V9Field } from "./v9-field";

const WAIT = 60; // seconds before "Send a new code" works again (Supabase's own limit is one email a minute)

// After Create account: "Check your email". Type the code from the email here, or tap the link in it.
// The code works on any device; the link signs you in on whichever browser opens it.
export function V9VerifyEmail({ email, next, onDone, onBack }: { email: string; next: string; onDone: () => void; onBack: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [wait, setWait] = useState(WAIT);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setNote(null);
    if (code.length < 6) return setError("Enter the code from the email.");
    setBusy(true);
    const { error: err } = await createClient().auth.verifyOtp({ email, token: code, type: "email" });
    setBusy(false);
    if (err) return setError(authMessage(err));
    onDone();
  }

  async function resend() {
    setError(null);
    setNote(null);
    const { error: err } = await createClient().auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (err) return setError(authMessage(err));
    setNote("New code sent. Use the newest email.");
    setWait(WAIT);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-start gap-3 rounded-km-input bg-(--w-tint) p-4">
        <MailCheck className="mt-0.5 size-6 shrink-0 text-(--w-brand)" aria-hidden="true" />
        <p className="text-[15px] leading-6">
          We sent a code to <strong className="break-all">{email}</strong>. Enter it below to finish making your account. It can take a minute, and may land in
          Spam or Quarantine.
        </p>
      </div>
      <V9Field id="verify-code" label="Code from the email" error={error}>
        <V9CodeInput id="verify-code" value={code} onChange={setCode} invalid={!!error} describedBy={error ? "verify-code-error" : undefined} />
      </V9Field>
      {note ? (
        <p role="status" className={ui.meta}>
          {note}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className={ui.primaryBar.replace("h-14", "h-12")}>
        {busy ? "Checking…" : "Confirm email"}
      </button>
      <div className="flex items-center justify-between text-[14px]">
        <button type="button" onClick={onBack} className={ui.textLink}>
          Wrong email? Go back
        </button>
        <button type="button" onClick={resend} disabled={wait > 0} className={`${ui.textLink} text-(--w-link) disabled:text-km-text-3 disabled:no-underline`}>
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </button>
      </div>
    </form>
  );
}
