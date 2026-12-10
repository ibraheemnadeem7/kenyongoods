import type { LucideIcon } from "lucide-react";

// One choice in a v10 form, after shadcn's radio-group cards: a bordered box with the label (and an optional second
// line) and a small radio or checkbox. The picked one gets a purple border and a light purple fill. A real <input>,
// so arrow keys and screen readers work; the whole box is the click target.
export function V10Option({
  name,
  title,
  line,
  on,
  onChange,
  kind = "radio",
  Icon,
}: {
  name: string;
  title: string;
  line?: string;
  on: boolean;
  onChange: () => void;
  kind?: "radio" | "checkbox";
  Icon?: LucideIcon;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 shadow-xs transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-zinc-400/50 ${
        on ? "border-(--w-brand) bg-(--w-tint)" : "border-zinc-200 bg-white hover:bg-zinc-50"
      }`}
    >
      {Icon ? <Icon className={`size-4 shrink-0 ${on ? "text-(--w-brand)" : "text-zinc-500"}`} aria-hidden="true" /> : null}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-zinc-900">{title}</span>
        {line ? <span className="block text-[13px] leading-5 text-zinc-500">{line}</span> : null}
      </span>
      <input type={kind} name={name} checked={on} onChange={onChange} className="sr-only" />
      {kind === "radio" ? (
        <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${on ? "border-(--w-brand)" : "border-zinc-300"}`}>
          {on ? <span className="size-2 rounded-full bg-(--w-brand)" /> : null}
        </span>
      ) : (
        <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] border ${on ? "border-(--w-brand) bg-(--w-brand)" : "border-zinc-300"}`}>
          {on ? (
            <svg viewBox="0 0 16 16" className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 8.5l3.2 3L13 4.5" />
            </svg>
          ) : null}
        </span>
      )}
    </label>
  );
}
