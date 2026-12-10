import type { LucideIcon } from "lucide-react";

export type V1Tile = { icon: LucideIcon; label: string; value: string; accent?: boolean };

// Design v1 info tiles: a 2-column grid of small gray tiles (icon in a white circle, gray label, bold value).
// Used for a seller's own listing (views, messages, plan, next step). The buyer page's V1Facts uses the same look.
export function V1Tiles({ items }: { items: V1Tile[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2">
      {items.map(({ icon: Icon, label, value, accent }) => (
        <div key={label} className="flex items-start gap-3 rounded-xl bg-[#f5f5f5] p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
            <Icon className="size-[18px] text-[#111111]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-[12px] font-medium text-[#707070]">{label}</dt>
            <dd className={`text-[14px] font-semibold leading-snug ${accent ? "text-[#6D28D9]" : "text-[#111111]"}`}>{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
