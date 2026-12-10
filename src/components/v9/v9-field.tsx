import type { ReactNode } from "react";

import { ui } from "@/components/v8/ui";

// One labelled form row for the sign-in and sign-up forms: label, the control, then a hint or an error under it.
// `id` must match the control's id so the label and the error are read out with it.
export function V9Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[15px] font-semibold text-km-ink">
        {label}
        {optional ? <span className="ml-1.5 font-normal text-km-text-3">optional</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className={`mt-1.5 ${ui.error}`}>
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={`mt-1.5 ${ui.meta}`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

// The shared input look (v8 input re-pointed to the v9 palette), slightly shorter so the sign-up form fits a pop-up.
export const fieldInput = ui.input.replace("h-12", "h-11");
