"use client";

// A segmented toggle, page size (docs/theme-spec-v8.md 5.6): gray track, the picked option on a white thumb,
// counts after the label. Works as tabs (role="tablist") so screen readers hear it as a switch between views.
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  boxed = false,
}: {
  label: string;
  options: { key: T; label: string; count?: number; badge?: boolean }[];
  value: T;
  onChange: (v: T) => void;
  boxed?: boolean; // inside a bordered box: the stronger gray track
}) {
  return (
    <div role="tablist" aria-label={label} className={`relative inline-flex max-w-full overflow-x-auto rounded-full p-1 [scrollbar-width:none] ${boxed ? "bg-km-fill-strong" : "bg-km-fill"}`}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.key)}
            className={`flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[16px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-km-ink sm:h-8 ${
              on ? "bg-white text-km-ink shadow-km-thumb" : "text-km-ink hover:bg-black/5"
            }`}
          >
            {o.label}
            {o.count !== undefined ? (
              o.badge && o.count ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-km-green px-1 text-[12px] font-bold tabular-nums text-white">
                  {o.count}
                  <span className="sr-only"> unread</span>
                </span>
              ) : (
                <span className="tabular-nums text-km-text-3">{o.count}</span>
              )
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
