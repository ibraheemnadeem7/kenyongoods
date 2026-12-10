"use client";

// A row of options that act as tabs, after shadcn's Tabs list: a grey track with the picked one on white.
export function V10Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { key: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex h-9 max-w-full items-center overflow-x-auto rounded-lg bg-zinc-100 p-[3px] [scrollbar-width:none]">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.key)}
            className={`inline-flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-zinc-400/50 ${
              on ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {o.label}
            {o.count !== undefined ? <span className="tabular-nums text-zinc-400">{o.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
