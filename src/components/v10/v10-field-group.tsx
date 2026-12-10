import type { ReactNode } from "react";

import { V10Suggested } from "./v10-suggested";

// A group of choices in a v10 form: a small label, an optional grey line, then the options in a grid.
export function V10FieldGroup({ title, sub, suggested = false, cols = 2, children }: { title: string; sub?: string; suggested?: boolean; cols?: 1 | 2 | 3; children: ReactNode }) {
  const grid = cols === 3 ? "sm:grid-cols-3" : cols === 2 ? "sm:grid-cols-2" : "";
  return (
    <fieldset>
      <legend className="flex items-center gap-2 text-sm font-medium text-zinc-900">
        {title}
        {suggested ? <V10Suggested /> : null}
      </legend>
      {sub ? <p className="mt-0.5 text-[13px] text-zinc-500">{sub}</p> : null}
      <div className={`mt-2 grid gap-2 ${grid}`}>{children}</div>
    </fieldset>
  );
}
