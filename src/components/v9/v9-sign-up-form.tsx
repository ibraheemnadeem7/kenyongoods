"use client";

import { useState } from "react";

import { ui } from "@/components/v8/ui";
import { alreadyHasAccount, authMessage } from "@/lib/auth/messages";
import {
  classYearsNow,
  concentrations,
  dorms,
  isKenyonEmail,
  majors,
  MAX_CONCENTRATIONS,
  MAX_MAJORS,
  MAX_MINORS,
  minors,
  tidyEmail,
} from "@/lib/kenyon/options";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

import { fieldInput, V9Field } from "./v9-field";
import { V9PasswordInput } from "./v9-password-input";
import { V9PickMany } from "./v9-pick-many";

type Errors = Partial<Record<"first" | "last" | "email" | "password" | "year" | "dorm" | "majors", string>>;

const MIN_PASSWORD = 8;
const chevron = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23474346' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 14px center",
};
const select = `${fieldInput} appearance-none pr-10`;

// Create a KenyonGoods account (2026-12-08): first and last name, @kenyon.edu email, password, class year, dorm,
// majors, and optional minors and concentrations. Everything but the password goes to Supabase as the new user's
// metadata; the database copies it into the profile (0006_email_accounts.sql), keeping only the last initial public.
// Supabase then emails a code to prove the address is theirs (onNeedsCode); if email confirmation is off in Supabase,
// the person is signed in straight away (onDone).
export function V9SignUpForm({
  email,
  setEmail,
  next,
  onDone,
  onNeedsCode,
  onHaveAccount,
}: {
  email: string;
  setEmail: (v: string) => void;
  next: string;
  onDone: () => void;
  onNeedsCode: (email: string) => void;
  onHaveAccount: () => void;
}) {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [password, setPassword] = useState("");
  const [year, setYear] = useState("");
  const [dorm, setDorm] = useState("");
  const [picked, setPicked] = useState<{ majors: string[]; minors: string[]; concentrations: string[] }>({ majors: [], minors: [], concentrations: [] });
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [exists, setExists] = useState(false);
  const [busy, setBusy] = useState(false);
  const years = classYearsNow();

  function check(addr: string): Errors {
    const e: Errors = {};
    if (!first.trim()) e.first = "Enter your first name.";
    if (!last.trim()) e.last = "Enter your last name.";
    if (!addr) e.email = "Enter your Kenyon email.";
    else if (!isKenyonEmail(addr)) e.email = "Use your @kenyon.edu email. Other emails can't sign up.";
    if (password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`;
    else if (!/[a-z]/i.test(password) || !/\d/.test(password)) e.password = "Use at least one letter and one number.";
    if (!year) e.year = "Pick your class year.";
    if (!dorm) e.dorm = "Pick your dorm.";
    if (!picked.majors.length) e.majors = "Pick your major, or Undeclared.";
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    setExists(false);
    const addr = tidyEmail(email);
    setEmail(addr);
    const e = check(addr);
    setErrors(e);
    const firstBad = Object.keys(e)[0];
    if (firstBad) {
      document.getElementById(`signup-${firstBad}`)?.focus();
      return;
    }
    if (!supabaseConfigured) return setError("Sign-up isn't switched on yet. It goes live once Supabase is connected.");

    setBusy(true);
    const { data, error: err } = await createClient().auth.signUp({
      email: addr,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        data: {
          first_name: first.trim(),
          last_name: last.trim(),
          class_year: year,
          dorm,
          majors: picked.majors,
          minors: picked.minors,
          concentrations: picked.concentrations,
        },
      },
    });
    setBusy(false);
    if (err) {
      if (err.code === "user_already_exists" || /already registered/i.test(err.message)) return setExists(true);
      return setError(authMessage(err));
    }
    if (alreadyHasAccount(data.user)) return setExists(true);
    if (data.session) return onDone();
    onNeedsCode(addr);
  }

  // An error goes away as soon as its field is changed.
  const clear = (k: keyof Errors) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined }));
  const described = (k: keyof Errors) => (errors[k] ? `signup-${k}-error` : undefined);

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <V9Field id="signup-first" label="First name" error={errors.first}>
          <input id="signup-first" autoComplete="given-name" value={first} onChange={(e) => (setFirst(e.target.value), clear("first"))} maxLength={40} aria-invalid={!!errors.first || undefined} aria-describedby={described("first")} className={fieldInput} />
        </V9Field>
        <V9Field id="signup-last" label="Last name" error={errors.last}>
          <input id="signup-last" autoComplete="family-name" value={last} onChange={(e) => (setLast(e.target.value), clear("last"))} maxLength={60} aria-invalid={!!errors.last || undefined} aria-describedby={described("last")} className={fieldInput} />
        </V9Field>
      </div>
      <p className={`-mt-2 ${ui.meta}`}>Others see your first name and last initial only.</p>

      <V9Field id="signup-email" label="Kenyon email" error={errors.email}>
        <input
          id="signup-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@kenyon.edu"
          value={email}
          onChange={(e) => (setEmail(e.target.value), clear("email"))}
          aria-invalid={!!errors.email || undefined}
          aria-describedby={described("email")}
          className={fieldInput}
        />
      </V9Field>

      <V9Field id="signup-password" label="Password" error={errors.password} hint={`At least ${MIN_PASSWORD} characters, with a letter and a number.`}>
        <V9PasswordInput id="signup-password" value={password} onChange={(v) => (setPassword(v), clear("password"))} autoComplete="new-password" invalid={!!errors.password} describedBy={errors.password ? "signup-password-error" : "signup-password-hint"} />
      </V9Field>

      <div className="grid grid-cols-2 gap-3">
        <V9Field id="signup-year" label="Class year" error={errors.year}>
          <select id="signup-year" value={year} onChange={(e) => (setYear(e.target.value), clear("year"))} aria-invalid={!!errors.year || undefined} aria-describedby={described("year")} className={`${select} ${year ? "" : "text-km-text-3"}`} style={chevron}>
            <option value="">Choose</option>
            {years.map((y) => (
              <option key={y} value={String(y)} className="text-km-ink">
                Class of {y}
              </option>
            ))}
          </select>
        </V9Field>
        <V9Field id="signup-dorm" label="Dorm" error={errors.dorm}>
          <select id="signup-dorm" value={dorm} onChange={(e) => (setDorm(e.target.value), clear("dorm"))} aria-invalid={!!errors.dorm || undefined} aria-describedby={described("dorm")} className={`${select} ${dorm ? "" : "text-km-text-3"}`} style={chevron}>
            <option value="">Choose</option>
            {dorms.map((d) => (
              <option key={d} value={d} className="text-km-ink">
                {d}
              </option>
            ))}
          </select>
        </V9Field>
      </div>

      <V9Field id="signup-majors" label="Major" error={errors.majors} hint="Not declared yet? Pick Undeclared.">
        <V9PickMany
          id="signup-majors"
          options={majors}
          value={picked.majors}
          onChange={(v) => (setPicked((p) => ({ ...p, majors: v })), clear("majors"))}
          max={MAX_MAJORS}
          placeholder="Choose your major"
          invalid={!!errors.majors}
          describedBy={errors.majors ? "signup-majors-error" : "signup-majors-hint"}
        />
      </V9Field>
      <V9Field id="signup-minors" label="Minor" optional>
        <V9PickMany id="signup-minors" options={minors} value={picked.minors} onChange={(v) => setPicked((p) => ({ ...p, minors: v }))} max={MAX_MINORS} placeholder="Choose a minor" />
      </V9Field>
      <V9Field id="signup-concentrations" label="Concentration" optional>
        <V9PickMany
          id="signup-concentrations"
          options={concentrations}
          value={picked.concentrations}
          onChange={(v) => setPicked((p) => ({ ...p, concentrations: v }))}
          max={MAX_CONCENTRATIONS}
          placeholder="Choose a concentration"
        />
      </V9Field>

      {exists ? (
        <p role="alert" className="rounded-km-input bg-km-promo px-4 py-3 text-[14px] font-medium text-km-ink">
          There&rsquo;s already an account with that email.{" "}
          <button type="button" onClick={onHaveAccount} className={`${ui.textLink} underline`}>
            Sign in instead
          </button>
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-km-input bg-km-promo px-4 py-3 text-[14px] font-medium text-km-ink">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className={ui.primaryBar.replace("h-14", "h-12")}>
        {busy ? "Creating your account…" : "Create account"}
      </button>
    </form>
  );
}
