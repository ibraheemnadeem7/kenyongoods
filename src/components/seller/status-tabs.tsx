import type { Status } from "./seller-data";

const labels: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };

// For sale / Free / Sold, as a segmented control: a gray track, the picked one raised in white.
export function StatusTabs({ value, counts, onChange }: { value: Status; counts: Record<Status, number>; onChange: (s: Status) => void }) {
  return (
    <div role="tablist" aria-label="Listing status" className="flex gap-1 rounded-xl bg-[#f3f1ee] p-1">
      {(Object.keys(labels) as Status[]).map((s) => {
        const on = s === value;
        return (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(s)}
            className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-[14px] outline-none transition focus-visible:ring-2 focus-visible:ring-plum ${
              on ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(22,18,31,0.12)]" : "text-[#3f3a4b] hover:text-ink"
            }`}
          >
            {labels[s]}
            <span className="tabular-nums text-[#5c566b]">{counts[s]}</span>
          </button>
        );
      })}
    </div>
  );
}
