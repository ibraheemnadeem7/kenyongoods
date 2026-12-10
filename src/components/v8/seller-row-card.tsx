import Link from "next/link";

import { nextOf } from "@/components/seller/console/plan-rows";
import { curveName } from "@/components/seller/new/draft";
import { coverOf, currentPrice, type SellerListing } from "@/components/seller/seller-data";
import { lineOpen } from "@/lib/market/line";

import { ListingPhoto } from "./listing-photo";

const plural = (n: number, one: string, many: string) => (n === 0 ? `no ${many}` : `${n} ${n === 1 ? one : many}`);

// One of your listings as a bordered row card (docs/theme-spec-v8.md 5.12): title, price with what happens next
// (a coming drop in red), the plan with views and messages; the photo flush right. Opens /sell/[id].
// While a Buy now or Free item is for sale and people are in line, "messages" becomes "N in line" (2026-12-09).
export function SellerRowCard({ item, now, highlight = false, interested = 0 }: { item: SellerListing; now: number; highlight?: boolean; interested?: number }) {
  const next = nextOf(item, now);
  const price = currentPrice(item, now);
  const plan = item.format === "auction" ? "Auction" : curveName(item.curve);
  const priceText = item.status === "free" ? "Free" : item.status === "sold" ? (item.soldFor ? `$${item.soldFor}` : "Given away") : `$${price}`;
  return (
    <Link
      href={`/sell/${item.id}`}
      className={`flex h-28 overflow-hidden rounded-km-photo border bg-white outline-none transition-colors hover:border-km-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink ${
        highlight ? "border-km-ink" : "border-km-line"
      }`}
    >
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-4">
        <span className="line-clamp-2 text-[16px] font-medium leading-[22px]">{item.title}</span>
        <span className="truncate text-[14px]">
          <span className={`font-medium tabular-nums ${item.status === "free" ? "text-km-green" : ""}`}>{priceText}</span>
          <span className={next.drop ? "text-km-red" : "text-km-text-3"}> · {next.text}</span>
        </span>
        <span className="truncate text-[14px] text-km-text-3">
          {plan} · {plural(item.views, "view", "views")} ·{" "}
          {interested && lineOpen(item) ? <span className="font-medium text-(--w-brand)">{interested} in line</span> : plural(item.messages, "message", "messages")}
        </span>
      </span>
      <span className="relative h-full w-28 shrink-0 bg-km-fill">
        <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="112px" />
      </span>
    </Link>
  );
}
