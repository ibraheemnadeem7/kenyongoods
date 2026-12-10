import { ChevronRight, TrendingDown } from "lucide-react";
import Link from "next/link";

import { nextOf } from "../../seller/console/plan-rows";
import { curveName } from "../../seller/new/draft";
import { coverOf, currentPrice, topBid, type SellerListing } from "../../seller/seller-data";
import { V2Photo } from "../v2-photo";
import { v2Tag } from "../v2-ui";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// Shared column layout for the list head and every row.
export const v2RowCols = "grid grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-4 px-4 sm:grid-cols-[minmax(0,1fr)_128px_176px_18px] sm:gap-5 sm:px-5";

// Design v2 row for one of your listings (replaces v1's seller cards): 4:5 thumbnail, title, the plan as an outlined
// tag (Decay, Firm, Auction) with views and messages; the price now with "from $55" / "firm price" / "top bid · 2 bids"
// / "to <buyer>" under it; what happens next (a coming price drop in purple with a down arrow); a chevron. Opens
// /sell/[id] until the seller listing view gets a v2 design. Phones fold What's next under the title.
export function V2ListingRow({ item, now, highlight = false }: { item: SellerListing; now: number; highlight?: boolean }) {
  const next = nextOf(item, now);
  const price = currentPrice(item, now);
  const top = item.format === "auction" ? topBid(item) : null;
  const plan = item.format === "auction" ? "Auction" : curveName(item.curve);

  const priceText = item.status === "free" ? "Free" : item.status === "sold" ? (item.soldFor ? `$${item.soldFor}` : "Given away") : `$${price}`;
  const sub =
    item.status === "sold"
      ? item.soldToName
        ? `to ${item.soldToName}`
        : ""
      : item.status === "free"
        ? `from $${item.startPrice}`
        : item.format === "auction"
          ? top
            ? `top bid · ${plural(item.bids.length, "bid", "bids")}`
            : "starting bid"
          : item.curve === "fixed"
            ? "firm price"
            : `from $${item.startPrice}`;
  const nextLine = (
    <span className={`inline-flex items-center gap-1.5 ${next.drop ? "font-semibold text-(--gg-brand-ink)" : "text-(--gg-ink-2)"}`}>
      {next.drop ? <TrendingDown className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" /> : null}
      {next.text}
    </span>
  );

  return (
    <Link
      href={`/sell/${item.id}`}
      className={`${v2RowCols} min-h-[96px] border-b border-(--gg-line) py-3 outline-none transition-colors last:border-b-0 hover:bg-(--gg-paper) focus-visible:bg-(--gg-paper) focus-visible:shadow-[inset_0_0_0_2px_var(--gg-brand)] ${
        highlight ? "bg-(--gg-brand-tint)/40" : ""
      }`}
    >
      <span className="flex min-w-0 items-center gap-3.5">
        <span className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-[6px] bg-(--gg-sunken)">
          <V2Photo {...coverOf(item)} title={item.title} category={item.category} sizes="56px" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">{item.title}</span>
          <span className="mt-1.5 flex items-center gap-2.5 whitespace-nowrap text-[13px] text-(--gg-muted)">
            <span className={`${v2Tag} bg-(--gg-surface) text-(--gg-ink-2) shadow-[inset_0_0_0_1px_var(--gg-line)]`}>{plan}</span>
            <span className="truncate">
              {plural(item.views, "view", "views")} · {plural(item.messages, "message", "messages")}
            </span>
          </span>
          <span className="mt-1 block text-[13px] sm:hidden">{nextLine}</span>
        </span>
      </span>
      <span className="text-right">
        <span className={`block text-[17px] font-semibold leading-[22px] tabular-nums ${item.status === "free" ? "text-(--gg-free)" : ""}`}>{priceText}</span>
        {sub ? <span className="mt-0.5 block text-[13px] tabular-nums text-(--gg-muted)">{sub}</span> : null}
      </span>
      <span className="hidden justify-end text-right text-[14px] sm:flex">{nextLine}</span>
      <ChevronRight className="size-[18px] text-(--gg-muted)" aria-hidden="true" />
    </Link>
  );
}
