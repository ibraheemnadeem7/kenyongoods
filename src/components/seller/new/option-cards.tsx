import { Check, type LucideIcon } from "lucide-react";

// A small set of choices shown as cards (radio buttons). The picked one gets a purple ring, a light tint and a
// check; the rest stay plain. Used for Buy now / Auction and for what happens at the end.
export function OptionCards<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { key: T; title: string; line: string; Icon?: LucideIcon }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-3 sm:grid-cols-2">
      {options.map(({ key, title, line, Icon }) => {
        const on = key === value;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(key)}
            className={`relative flex items-start gap-3 rounded-2xl p-4 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 ${
              on ? "bg-[#f8f5ff] ring-2 ring-plum" : "bg-white ring-1 ring-black/[0.12] hover:ring-black/30"
            }`}
          >
            {Icon ? (
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${on ? "bg-white text-plum" : "bg-[#f3f1ee] text-[#3f3a4b]"}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
            ) : null}
            <span className="min-w-0 flex-1 pr-6">
              <span className="block text-[15px] font-semibold text-ink">{title}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-[#5c566b]">{line}</span>
            </span>
            <span
              aria-hidden="true"
              className={`absolute right-3.5 top-3.5 flex size-5 items-center justify-center rounded-full ${on ? "bg-plum text-white" : "ring-1 ring-black/20"}`}
            >
              {on ? <Check className="size-3" strokeWidth={3} /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
