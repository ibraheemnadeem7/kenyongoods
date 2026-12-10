import type { LucideIcon } from "lucide-react";

// One choice in a form (docs/theme-spec-v8.md 5.14): label (and an optional second line) on the left, a round
// radio or square checkbox on the right. A real <input>, so arrow keys and screen readers work; the whole row
// is the click target. Put several inside a <fieldset> with hairlines between them.
export function OptionRow({
  name,
  title,
  line,
  on,
  onChange,
  kind = "radio",
  Icon,
  badge,
}: {
  name: string;
  title: string;
  line?: string;
  on: boolean;
  onChange: () => void;
  kind?: "radio" | "checkbox";
  Icon?: LucideIcon;
  badge?: string;
}) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-4 py-3">
      {Icon ? <Icon className="size-6 shrink-0 text-km-ink" aria-hidden="true" /> : null}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[16px] text-km-ink">
          {title}
          {badge ? <span className="inline-flex h-5 items-center rounded-km-badge bg-km-green px-1.5 text-[12px] font-medium text-white">{badge}</span> : null}
        </span>
        {line ? <span className="block text-[14px] text-km-text-3">{line}</span> : null}
      </span>
      <input type={kind} name={name} checked={on} onChange={onChange} className="peer sr-only" />
      {kind === "radio" ? (
        <span
          aria-hidden="true"
          className={`size-[22px] shrink-0 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-km-ink ${on ? "border-[6px] border-km-ink" : "border-2 border-km-icon-muted"}`}
        />
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-[22px] shrink-0 items-center justify-center border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-km-ink ${on ? "border-km-ink bg-km-ink" : "border-km-icon-muted"}`}
        >
          {on ? (
            <svg viewBox="0 0 16 16" className="size-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 8.5l3.2 3L13 4.5" />
            </svg>
          ) : null}
        </span>
      )}
    </label>
  );
}
