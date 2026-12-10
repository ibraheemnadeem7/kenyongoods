import type { LucideIcon } from "lucide-react";

// One headline number with a short line under it saying what it means.
export function KpiTile({ label, value, note, Icon }: { label: string; value: string; note: string; Icon: LucideIcon }) {
  return (
    <div className="rounded-2xl bg-[#f7f6f4] px-4 py-4 sm:px-5">
      <dt className="flex items-center gap-1.5 text-[13px] font-medium text-[#5c566b]">
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </dt>
      <dd>
        <span className="mt-1 block text-[28px] font-semibold tabular-nums tracking-[-0.03em] text-ink">{value}</span>
        <span className="mt-0.5 block text-[13px] text-[#5c566b]">{note}</span>
      </dd>
    </div>
  );
}
