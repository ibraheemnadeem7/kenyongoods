import Link from "next/link";

import { SellerPhoto } from "../seller/seller-photo";
import { ME, coverOf, currentPrice, type MarketListing } from "../seller/seller-data";

// Design v1 card (Depop style): a square photo with no border or shadow, then the price in bold, the title and one
// gray line with the condition and where to pick it up. Small black tags on the photo for Auction and Yours, and a bigger green Free tag (green = the Free section).
export function V1Card({ item, now, priority = false }: { item: MarketListing; now: number; priority?: boolean }) {
  const free = item.status === "free";
  const auction = item.format === "auction" && !free;
  const price = currentPrice(item, now);
  const bids = item.bids.length;
  const mine = item.sellerId === ME;
  const isBook = item.category === "books";
  const tag = "rounded-[3px] px-1.5 py-0.5 text-[11px] font-semibold";
  const meta = [isBook ? item.where : item.condition, isBook ? item.condition : item.where].filter(Boolean).join(" · ");

  return (
    <Link href={`/design/v1/listings/${item.id}`} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-4">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f3f3f3]">
        <SellerPhoto
          {...coverOf(item)}
          title={item.title}
          category={item.category}
          sizes="(min-width: 1280px) 230px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          zoom
          priority={priority}
        />
        {auction || mine || free ? (
          <span className="absolute bottom-2 left-2 flex items-end gap-1">
            {mine ? <span className={`${tag} bg-white text-[#111111]`}>Yours</span> : null}
            {auction ? <span className={`${tag} bg-[#111111] text-white`}>Auction</span> : null}
            {free ? <span className="rounded-[4px] bg-[#1b6b43] px-2.5 py-1 text-[14px] font-bold text-white">Free</span> : null}
          </span>
        ) : null}
      </div>

      <div className="mt-2.5">
        <p className="flex items-baseline gap-2">
          {free ? (
            <span className="text-[16px] font-bold text-[#1b6b43]">Free</span>
          ) : (
            <span className="text-[16px] font-bold tabular-nums text-[#111111]">${price}</span>
          )}
          {!free && !auction && item.startPrice > price ? (
            <span className="text-[14px] tabular-nums text-[#8a8a8a]">
              <span className="sr-only">originally ${item.startPrice}</span>
              <s aria-hidden="true">${item.startPrice}</s>
            </span>
          ) : null}
          {auction ? <span className="text-[13px] text-[#707070]">{bids ? `${bids} bid${bids === 1 ? "" : "s"}` : "No bids yet"}</span> : null}
        </p>
        <p className="mt-0.5 truncate text-[14px] text-[#111111] group-hover:underline">{item.title}</p>
        {meta ? <p className="mt-0.5 truncate text-[13px] text-[#707070]">{meta}</p> : null}
      </div>
    </Link>
  );
}
