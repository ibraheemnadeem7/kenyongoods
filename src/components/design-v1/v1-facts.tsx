import { BookOpen, Clock, MapPin, Sparkles, Wallet, type LucideIcon } from "lucide-react";

import { spanLong, type MarketListing } from "../seller/seller-data";

// Design v1 listing facts: a 2 x 2 grid of small tiles (icon, gray label, bold value) for Condition, Pickup (or
// Course for books), Payment and Listed. Replaces the "Like new • Kitchen • Pickup: Leonard" text line and the
// trust lines. The category is in the breadcrumb above.
export function V1Facts({ item, now }: { item: MarketListing; now: number }) {
  const isBook = item.category === "books";
  const facts: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Sparkles, label: "Condition", value: item.condition || "Not given" },
    isBook ? { icon: BookOpen, label: "Course", value: item.where } : { icon: MapPin, label: "Pickup", value: item.where },
    { icon: Wallet, label: "Payment", value: "Cash or Venmo" },
    { icon: Clock, label: "Listed", value: `${spanLong(now - item.listedAt)} ago` },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2">
      {facts.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-start gap-3 rounded-xl bg-[#f5f5f5] p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
            <Icon className="size-[18px] text-[#111111]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-[12px] font-medium text-[#707070]">{label}</dt>
            <dd className="text-[14px] font-semibold leading-snug text-[#111111]">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
