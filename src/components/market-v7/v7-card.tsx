import { Gavel } from "lucide-react";
import Link from "next/link";

import type { Summary } from "../profile/people";
import { RatingInline } from "../profile/rating-inline";
import { SellerPhoto } from "../seller/seller-photo";
import { SellerPriceChip } from "../seller/seller-price-chip";
import { ME, coverOf, currentPrice, type MarketListing } from "../seller/seller-data";

// A compact card for the buying page's 4-column grid (2026-10-17, option A on the design canvas): 4:3 photo with
// small badges (course code for books, Yours, Auction), a one-line title, the price with where to pick it up (or the
// bid count for auctions), and a small chip for what happens next. The whole card opens the listing.
// With `seller` (2026-10-19, profiles and ratings), a line under the title shows who's selling and their seller rating.
export function V7Card({
  item,
  now,
  hideCourse = false,
  priority = false,
  seller,
}: {
  item: MarketListing;
  now: number;
  hideCourse?: boolean;
  priority?: boolean;
  seller?: { name: string; summary: Summary };
}) {
  const free = item.status === "free";
  const isBook = item.category === "books";
  const auction = item.format === "auction" && !free;
  const price = currentPrice(item, now);
  const bids = item.bids.length;
  const mine = item.sellerId === ME;
  const badge = "rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm";

  return (
    <Link
      href={`/listings/${item.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[14px] bg-white ring-1 ring-black/[0.09] outline-none transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(22,18,31,0.10)] hover:ring-black/20 focus-visible:ring-2 focus-visible:ring-plum"
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-black/[0.06] bg-[#efece8]">
        <SellerPhoto
          {...coverOf(item)}
          title={item.title}
          category={item.category}
          sizes="(min-width: 1024px) 220px, (min-width: 640px) 33vw, 50vw"
          zoom
          priority={priority}
        />
        {isBook && !hideCourse ? <span className={`absolute left-2 top-2 bg-white/95 tracking-wide text-ink ${badge}`}>{item.where}</span> : null}
        {auction || mine ? (
          <span className="absolute right-2 top-2 flex gap-1">
            {mine ? <span className={`bg-ink text-white ${badge}`}>Yours</span> : null}
            {auction ? (
              <span className={`inline-flex items-center gap-1 bg-white/95 text-ink ${badge}`}>
                <Gavel className="size-3" aria-hidden="true" />
                Auction
              </span>
            ) : null}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2">
        <p className="truncate text-[13px] font-medium text-ink">{item.title}</p>
        {seller && !mine ? (
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] text-[#5c566b]">
            <span className="truncate">{seller.name}</span>
            <RatingInline summary={seller.summary} label="seller rating" className="shrink-0 text-[11px]" />
          </p>
        ) : null}
        <p className="mt-0.5 flex min-w-0 items-baseline gap-1.5">
          {free ? (
            <span className="text-[16px] font-semibold text-plum">Free</span>
          ) : (
            <span className="text-[16px] font-semibold tabular-nums text-ink">${price}</span>
          )}
          {!free && !auction && item.startPrice > price ? (
            <span className="text-[12px] tabular-nums text-[#5c566b]">
              <span className="sr-only">originally ${item.startPrice}</span>
              <s aria-hidden="true">${item.startPrice}</s>
            </span>
          ) : null}
          <span className="truncate text-[12px] text-[#5c566b]">{isBook ? item.condition : auction && bids ? `${bids} bid${bids === 1 ? "" : "s"}, ${item.where}` : item.where}</span>
        </p>
        {item.status === "active" ? (
          <div className="mt-auto">
            <SellerPriceChip item={item} price={price} now={now} small />
          </div>
        ) : null}
      </div>
    </Link>
  );
}
