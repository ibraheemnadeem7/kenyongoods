import Link from "next/link";

import { curveName } from "../../seller/new/draft";
import { SellerPhoto } from "../../seller/seller-photo";
import { coverOf, currentPrice, type SellerListing } from "../../seller/seller-data";
import { nextOf } from "../../seller/console/plan-rows";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// Design v1 card for your own listings (2026-10-30): the buying page's card (rounded square photo, bold price,
// title) plus what sellers care about: the plan as a tag on the photo, views and messages, and what happens next
// (the next price drop in purple). Opens /design/v1/sell/[id].
export function V1SellerCard({ item, now, highlight = false }: { item: SellerListing; now: number; highlight?: boolean }) {
  const next = nextOf(item, now);
  const price = currentPrice(item, now);
  const plan = item.format === "auction" ? "Auction" : curveName(item.curve);
  return (
    <Link href={`/design/v1/sell/${item.id}`} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-4">
      <div className={`relative aspect-square overflow-hidden rounded-xl bg-[#f3f3f3] ${highlight ? "ring-2 ring-[#6D28D9] ring-offset-2" : ""}`}>
        <SellerPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="(min-width: 1024px) 230px, (min-width: 640px) 33vw, 50vw" zoom />
        {item.status === "active" ? <span className="absolute bottom-2 left-2 rounded-[4px] bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[#111111]">{plan}</span> : null}
        {item.status === "free" ? <span className="absolute bottom-2 left-2 rounded-[4px] bg-[#1b6b43] px-2.5 py-1 text-[14px] font-bold text-white">Free</span> : null}
        {item.status === "sold" ? <span className="absolute bottom-2 left-2 rounded-[4px] bg-[#111111] px-2.5 py-1 text-[14px] font-bold text-white">Sold</span> : null}
      </div>
      <div className="mt-2.5">
        <p className="flex items-baseline gap-2">
          {item.status === "free" ? (
            <span className="text-[16px] font-bold text-[#1b6b43]">Free</span>
          ) : (
            <span className="text-[16px] font-bold tabular-nums text-[#111111]">{item.status === "sold" ? (item.soldFor ? `$${item.soldFor}` : "Given away") : `$${price}`}</span>
          )}
          <span className={`truncate text-[13px] ${next.drop ? "font-semibold text-[#6D28D9]" : "text-[#707070]"}`}>{next.text}</span>
        </p>
        <p className="mt-0.5 truncate text-[14px] text-[#111111] group-hover:underline">{item.title}</p>
        <p className="mt-0.5 truncate text-[13px] text-[#707070]">
          {plural(item.views, "view", "views")} · {plural(item.messages, "message", "messages")}
        </p>
      </div>
    </Link>
  );
}
