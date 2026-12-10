import Link from "next/link";

import { SellerPhoto } from "../seller/seller-photo";
import { coverOf } from "../seller/seller-data";
import { shortDate, type Sale } from "./people";

// What someone has sold or given away, newest first. Who bought it isn't shown.
export function ProfileSold({ items, mine }: { items: Sale[]; mine: boolean }) {
  if (!items.length) {
    return <p className="rounded-2xl bg-[#f7f6f4] px-6 py-10 text-center text-[15px] text-[#3f3a4b]">{mine ? "You haven’t sold anything yet." : "Nothing sold yet."}</p>;
  }
  return (
    <ul className="divide-y divide-black/[0.06] rounded-2xl bg-white ring-1 ring-black/[0.09]">
      {items.map((s) => {
        const body = (
          <>
            <span className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-lg bg-[#efece8]">
              <SellerPhoto {...coverOf({ photos: s.photo ? [s.photo] : [] })} title={s.title} category={s.category} sizes="64px" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium text-ink">{s.title}</span>
              <span className="block text-[13px] text-[#5c566b]">{shortDate(s.at)}</span>
            </span>
            <span className={`shrink-0 text-right text-[15px] font-semibold tabular-nums ${s.price ? "text-ink" : "text-plum"}`}>{s.price ? `Sold for $${s.price}` : "Given away free"}</span>
          </>
        );
        return (
          <li key={s.id}>
            {s.listingId ? (
              <Link href={`/listings/${s.listingId}`} className="flex items-center gap-3 px-3 py-2.5 outline-none transition-colors hover:bg-[#fbfaf9] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-plum sm:px-4">
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-3 px-3 py-2.5 sm:px-4">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
