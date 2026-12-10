"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ui } from "@/components/v8/ui";
import { authMessage } from "@/lib/auth/messages";
import { createClient } from "@/lib/supabase/client";

import { V9Field } from "./v9-field";
import { V9PasswordInput } from "./v9-password-input";

const MIN_PASSWORD = 8;

// The one box on /reset-password: the new password, then on to the buying page.
export function V9NewPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD || !/[a-z]/i.test(password) || !/\d/.test(password))
      return setError(`Use at least ${MIN_PASSWORD} characters, with a letter and a number.`);
    setBusy(true);
    const { error: err } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (err) return setError(authMessage(err));
    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <V9Field id="new-password" label="New password" error={error} hint={`At least ${MIN_PASSWORD} characters, with a letter and a number.`}>
        <V9PasswordInput id="new-password" value={password} onChange={setPassword} autoComplete="new-password" invalid={!!error} describedBy={error ? "new-password-error" : "new-password-hint"} />
      </V9Field>
      <button type="submit" disabled={busy} className={ui.primaryBar.replace("h-14", "h-12")}>
        {busy ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
