import { Gavel } from "lucide-react";
import Link from "next/link";

import { ME, coverOf, currentPrice, type MarketListing } from "../seller/seller-data";
import { V2Photo } from "./v2-photo";
import { v2FreeTag, v2Focus, v2Tag } from "./v2-ui";

// Design v2 card (2026-10-31): a 4:5 photo (rounded 8px, no border) with tags top-left (Yours, Auction, Free), then
// the title, one meta line (condition · pickup dorm, or course code · condition for books, the code in mono) and the
// price row: price with the start price struck once it has dropped, or the bid count for auctions, or Free in green.
export function V2Card({ item, now, priority = false }: { item: MarketListing; now: number; priority?: boolean }) {
  const free = item.status === "free";
  const auction = item.format === "auction" && !free;
  const price = currentPrice(item, now);
  const bids = item.bids.length;
  const mine = item.sellerId === ME;
  const isBook = item.category === "books";

  return (
    <Link href={`/design/v2/listings/${item.id}`} className={`group block rounded-[8px] ${v2Focus} focus-visible:outline-offset-4`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-(--gg-sunken)">
        <V2Photo
          {...coverOf(item)}
          title={item.title}
          category={item.category}
          sizes="(min-width: 1024px) 290px, (min-width: 640px) 33vw, 50vw"
          zoom
          priority={priority}
        />
        {mine || auction || free ? (
          <span className="absolute left-2.5 top-2.5 flex gap-1.5">
            {mine ? <span className={`${v2Tag} bg-(--gg-surface) text-(--gg-ink)`}>Yours</span> : null}
            {auction ? (
              <span className={`${v2Tag} bg-(--gg-ink) text-white`}>
                <Gavel className="size-3" aria-hidden="true" />
                Auction
              </span>
            ) : null}
            {free ? <span className={v2FreeTag}>Free</span> : null}
          </span>
        ) : null}
      </div>

      <div className="pt-3">
        <p className="truncate text-[15px] font-medium leading-5 text-(--gg-ink) group-hover:underline group-hover:underline-offset-[3px]">{item.title}</p>
        <p className="mt-0.5 truncate text-[13px] leading-[18px] text-(--gg-muted)">
          {isBook ? (
            <>
              <span className="gg-mono text-[12px] text-(--gg-ink-2)">{item.where}</span>
              {item.condition ? ` · ${item.condition}` : ""}
            </>
          ) : (
            [item.condition, item.where].filter(Boolean).join(" · ")
          )}
        </p>
        <p className="mt-2 flex items-baseline gap-2">
          {free ? (
            <span className="text-[17px] font-semibold leading-[22px] text-(--gg-free)">Free</span>
          ) : (
            <span className="text-[17px] font-semibold leading-[22px] tabular-nums text-(--gg-ink)">${price}</span>
          )}
          {!free && !auction && item.startPrice > price ? (
            <span className="text-[14px] tabular-nums text-(--gg-muted)">
              <span className="sr-only">originally ${item.startPrice}</span>
              <s aria-hidden="true">${item.startPrice}</s>
            </span>
          ) : null}
          {auction ? <span className="gg-mono text-[12px] text-(--gg-muted)">{bids ? `${bids} bid${bids === 1 ? "" : "s"}` : "No bids yet"}</span> : null}
        </p>
      </div>
    </Link>
  );
}
