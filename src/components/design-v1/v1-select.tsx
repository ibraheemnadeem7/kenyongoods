import { ChevronDown } from "lucide-react";

// Design v1 filter button: a native menu dressed as Depop's square filter buttons. Shows its label until something
// other than the first option is picked, then shows the pick in bold with a black border.
export function V1Select({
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
  const on = value !== options[0]?.value;
  return (
    <label className={`relative flex h-10 shrink-0 items-center rounded-[4px] border bg-white text-[14px] focus-within:ring-2 focus-within:ring-[#6D28D9] ${on ? "border-[#111111] font-semibold" : "border-[#d4d4d4] hover:border-[#111111]"}`}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-full cursor-pointer appearance-none bg-transparent pl-3.5 pr-9 text-[#111111] outline-none">
        {options.map((o, i) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {i === 0 ? label : o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-[#111111]" aria-hidden="true" />
    </label>
  );
}
