// A row of pill options where one can be picked (radio buttons that look like the app's chips).
export function ChoiceChips<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { key: T; label: string; sub?: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={String(o.key)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.key)}
            className={`flex min-h-11 flex-col items-center justify-center rounded-full px-4 text-[15px] outline-none transition focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 ${
              on ? "bg-ink font-medium text-white" : "bg-white text-ink ring-1 ring-black/15 hover:ring-ink"
            }`}
          >
            <span>{o.label}</span>
            {o.sub ? <span className={`text-[11px] leading-tight ${on ? "text-white/70" : "text-[#5c566b]"}`}>{o.sub}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
