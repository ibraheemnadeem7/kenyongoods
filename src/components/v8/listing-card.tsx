import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { ME, coverOf, currentPrice, type MarketListing } from "@/components/seller/seller-data";
import { nextChange } from "@/lib/market/next-change";

import { ListingBadge } from "./listing-badge";
import { ListingPhoto } from "./listing-photo";

// A listing in a grid or carousel (docs/theme-spec-v8.md 5.7), sized and worded like Uber Eats' grocery cards
// (2026-11-07): a square photo on a light gray tile with one badge ("Free", "14% off", "Auction"); then the price
// in bold with the starting price struck through, the title in up to two lines, a gray line with the place, and
// a red deal tag for the next change ("↓ $35 tonight ›"). The whole card opens the listing.
export function ListingCard({
  item,
  now,
  hideCourse = false,
  priority = false,
  sizes = "(min-width: 1280px) 16vw, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw",
}: {
  item: MarketListing;
  now: number;
  hideCourse?: boolean; // already filtering by this class, so show the condition instead of the course code
  priority?: boolean;
  sizes?: string;
}) {
  const free = item.status === "free";
  const auction = item.format === "auction" && !free;
  const price = currentPrice(item, now);
  const mine = item.sellerId === ME;
  const bids = item.bids.length;
  const book = item.category === "books";
  const where = book && hideCourse ? item.condition : item.where;
  const meta = [mine ? "Yours" : null, where].filter(Boolean).join(" · ");
  const change = nextChange(item, price, now);
  // The deal tag: red for a coming drop or turning free, black for when bidding ends. "Comes down" gets none.
  const tag = change && change.kind !== "comes-down" && !free ? change : null;

  return (
    <Link href={`/listings/${item.id}`} className="group relative block rounded-km-photo outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-km-ink">
      <div className="relative aspect-square overflow-hidden rounded-km-photo bg-km-fill">
        <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes={sizes} priority={priority} />
        <span aria-hidden="true" className="absolute inset-0 bg-black/0 transition-colors duration-150 group-hover:bg-black/[0.04]" />
        <ListingBadge free={free} auction={auction} start={item.startPrice} price={price} />
      </div>

      <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 text-[18px] leading-6">
        {free ? (
          <span className="font-medium text-km-green">Free</span>
        ) : (
          <span className="font-medium tabular-nums text-km-ink">${price}</span>
        )}
        {!free && !auction && item.startPrice > price ? (
          <span className="text-[16px] tabular-nums text-km-text-3">
            <span className="sr-only">originally ${item.startPrice}</span>
            <s aria-hidden="true">${item.startPrice}</s>
          </span>
        ) : null}
        {auction ? (
          <span className="text-[14px] text-km-text-3">{bids ? `${bids} bid${bids === 1 ? "" : "s"}` : "no bids yet"}</span>
        ) : null}
      </p>
      <p className="mt-0.5 line-clamp-2 text-[16px] leading-[22px] text-km-text-2">{item.title}</p>
      {meta ? <p className="mt-0.5 truncate text-[14px] leading-5 text-km-text-3">{meta}</p> : null}
      {tag ? (
        <span
          className={`mt-1.5 inline-flex h-6 max-w-full items-center gap-0.5 rounded-km-badge px-1.5 text-[14px] font-medium text-white ${
            tag.kind === "auction" ? "bg-km-button" : "bg-km-red"
          }`}
        >
          <span aria-hidden="true" className="truncate">
            {tag.kind === "auction" ? tag.short.replace("Auction · ends", "Ends") : tag.short}
          </span>
          <span className="sr-only">{tag.long}</span>
          <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        </span>
      ) : null}
    </Link>
  );
}
