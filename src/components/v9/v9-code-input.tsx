"use client";

import { fieldInput } from "./v9-field";

// The box for the code Supabase emails (6 digits by default; up to 10 if the project is set that way).
// Digits only; pasting "123 456" or "123-456" works too.
export function V9CodeInput({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <input
      id={id}
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="123456"
      maxLength={14}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={`${fieldInput} text-center text-[22px] font-semibold tracking-[0.3em]`}
    />
  );
}
