import { ChevronDown } from "lucide-react";

// Design v2 filter select: "Label Value" in a bordered 36px box (muted label, bold value), a native menu underneath so
// it works with keyboards and screen readers. Options carry their counts in the label, e.g. "North campus (9)".
export function V2Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; disabled?: boolean }[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="relative inline-flex h-9 shrink-0 items-center rounded-[8px] bg-(--gg-surface) text-[14px] shadow-[inset_0_0_0_1px_var(--gg-control)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--gg-ink)] focus-within:shadow-[inset_0_0_0_1px_var(--gg-brand),0_0_0_3px_var(--gg-brand-tint)]">
      <span className="pl-3 text-(--gg-muted)">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full cursor-pointer appearance-none bg-transparent pl-1.5 pr-8 font-semibold text-(--gg-ink) outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-(--gg-muted)" aria-hidden="true" />
    </label>
  );
}
