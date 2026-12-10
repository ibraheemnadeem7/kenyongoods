import type { ReactNode } from "react";

// A group of choices in a form (docs/theme-spec-v8.md 5.14): heading, a short gray subtitle, then rows with
// hairlines between them. `suggested` marks a field the AI filled in.
export function FormGroup({ title, sub, suggested = false, children, rows = true }: { title: string; sub?: string; suggested?: boolean; children: ReactNode; rows?: boolean }) {
  return (
    <fieldset>
      <legend className="flex items-center gap-2 font-km-display text-[20px] font-bold leading-6 text-km-ink">
        {title}
        {suggested ? <span className="inline-flex h-5 items-center rounded-km-badge bg-km-green px-1.5 font-km text-[12px] font-medium text-white">Suggested</span> : null}
      </legend>
      {sub ? <p className="mt-1 text-[14px] text-km-text-2">{sub}</p> : null}
      <div className={rows ? "mt-1 divide-y divide-km-line border-b border-km-line" : "mt-3"}>{children}</div>
    </fieldset>
  );
}
