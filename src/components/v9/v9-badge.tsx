import { ME, currentPrice, type MarketListing } from "@/components/seller/seller-data";

import { w } from "./v9-ui";

// The one small tag in the photo's top-left corner, like Weee!'s "NEW" and "RESTOCKED": FREE (green), the % off once
// a buy-now price has come down (red), AUCTION (purple), or NEW for things listed in the last day.
export function V9Badge({ item, now }: { item: MarketListing; now: number }) {
  const base = `absolute left-2 top-2 ${w.capsTag} h-[22px] rounded-[6px] px-1.5`;
  if (item.status === "free") return <span className={`${base} bg-(--w-free) text-white`}>Free</span>;
  if (item.format === "auction") return <span className={`${base} bg-(--w-brand) text-white`}>Auction</span>;
  const price = currentPrice(item, now);
  const off = item.startPrice > price ? Math.round(((item.startPrice - price) / item.startPrice) * 100) : 0;
  if (off >= 1) return <span className={`${base} bg-(--w-price) text-white`}>{off}% off</span>;
  if (now - item.listedAt < 86_400_000 && item.sellerId !== ME) return <span className={`${base} bg-(--w-free-tint) text-(--w-free)`}>New</span>;
  return null;
}
