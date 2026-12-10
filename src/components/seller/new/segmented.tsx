// One row of equal choices on a gray track; the picked one is a raised white segment. Fits on a phone.
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl bg-[#f3f1ee] p-1">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={String(o.key)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.key)}
            className={`h-10 min-w-0 flex-1 rounded-lg px-2 text-[14px] outline-none transition focus-visible:ring-2 focus-visible:ring-plum sm:text-[15px] ${
              on ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(22,18,31,0.12)]" : "text-[#3f3a4b] hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
