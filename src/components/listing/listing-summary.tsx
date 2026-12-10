import { Gavel, MapPin } from "lucide-react";

import { SellerPriceChip } from "../seller/seller-price-chip";
import { currentPrice, spanLong, type MarketListing } from "../seller/seller-data";

// Title, price (or current bid), what happens next, condition and where.
export function ListingSummary({ item, now }: { item: MarketListing; now: number }) {
  const price = currentPrice(item, now);
  const auction = item.format === "auction" && item.status === "active";
  const bids = item.bids.length;
  return (
    <>
      {auction ? (
        <p className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#f3f1ee] px-2.5 py-1 text-[12px] font-semibold text-[#3f3a4b]">
          <Gavel className="size-3" aria-hidden="true" />
          Auction
        </p>
      ) : null}
      <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[30px]">{item.title}</h1>

      <p className="mt-2 flex flex-wrap items-baseline gap-x-2.5">
        {item.status === "free" ? (
          <span className="text-[30px] font-semibold tracking-[-0.03em] text-plum">Free</span>
        ) : item.status === "sold" ? (
          <span className="text-[30px] font-semibold tabular-nums tracking-[-0.03em] text-ink">{item.soldFor ? `Sold for $${item.soldFor}` : "Given away"}</span>
        ) : (
          <span className="text-[30px] font-semibold tabular-nums tracking-[-0.03em] text-ink">${price}</span>
        )}
        {auction ? (
          <span className="text-[15px] text-[#5c566b]">{bids ? `current bid · ${bids} bid${bids === 1 ? "" : "s"}` : "starting bid · no bids yet"}</span>
        ) : item.status === "active" && item.startPrice > price ? (
          <span className="text-[16px] tabular-nums text-[#5c566b]">
            <span className="sr-only">originally ${item.startPrice}</span>
            <s aria-hidden="true">${item.startPrice}</s>
          </span>
        ) : null}
      </p>
      {item.status === "active" ? <SellerPriceChip item={item} price={price} now={now} /> : null}

      <dl className="mt-4 space-y-1 text-[14px]">
        {item.condition ? (
          <div className="flex gap-2">
            <dt className="w-24 shrink-0 text-[#5c566b]">Condition</dt>
            <dd className="text-ink">{item.condition}</dd>
          </div>
        ) : null}
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-[#5c566b]">{item.category === "books" ? "Course" : "Pickup"}</dt>
          <dd className="flex items-center gap-1 text-ink">
            {item.category === "books" ? null : <MapPin className="size-3.5 text-[#5c566b]" aria-hidden="true" />}
            {item.where}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-[#5c566b]">Listed</dt>
          <dd className="text-ink">{spanLong(now - item.listedAt)} ago</dd>
        </div>
      </dl>
    </>
  );
}
