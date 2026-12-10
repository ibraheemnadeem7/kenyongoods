import { X } from "lucide-react";

export type ActiveFilter = { key: string; label: string; clear: () => void };

// Above the results: one chip per filter in use, each with an X to drop it, and Clear all.
export function V7ActiveFilters({ items, onClearAll }: { items: ActiveFilter[]; onClearAll: () => void }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={f.clear}
          aria-label={`Remove filter: ${f.label}`}
          className="flex h-9 items-center gap-1.5 rounded-full bg-[#f3f1ee] px-3 text-[13px] font-medium text-ink outline-none transition-colors hover:bg-[#e9e6e1] focus-visible:ring-2 focus-visible:ring-plum"
        >
          {f.label}
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ))}
      <button type="button" onClick={onClearAll} className="h-9 px-2 text-[13px] font-semibold text-plum outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum">
        Clear all
      </button>
    </div>
  );
}
