import type { LucideIcon } from "lucide-react";

// Design v1 dashboard number: an icon in a circle, a label, the big number and one line on what it means.
// `hero` is the green version (money, like Free) for the most important number (Earned).
export function V1Kpi({ label, value, note, Icon, hero = false }: { label: string; value: string; note: string; Icon: LucideIcon; hero?: boolean }) {
  return (
    <div className={`flex flex-col rounded-2xl p-4 sm:p-5 ${hero ? "bg-[#1b6b43] text-white" : "bg-[#f5f5f5] text-[#111111]"}`}>
      <dt className={`flex items-center gap-2 text-[13px] font-semibold ${hero ? "text-white/80" : "text-[#707070]"}`}>
        <span className={`flex size-8 items-center justify-center rounded-full ${hero ? "bg-white/15" : "bg-white"}`}>
          <Icon className={`size-4 ${hero ? "text-white" : "text-[#111111]"}`} strokeWidth={2} aria-hidden="true" />
        </span>
        {label}
      </dt>
      <dd className="mt-auto pt-4">
        <span className="block text-[32px] font-bold leading-none tabular-nums tracking-[-0.02em] sm:text-[36px]">{value}</span>
        <span className={`mt-2 block text-[13px] leading-snug ${hero ? "text-white/80" : "text-[#707070]"}`}>{note}</span>
      </dd>
    </div>
  );
}
