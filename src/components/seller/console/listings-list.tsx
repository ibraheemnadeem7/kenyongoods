import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { curveName } from "../new/draft";
import { SellerPhoto } from "../seller-photo";
import { coverOf, currentPrice, type SellerListing } from "../seller-data";
import { nextOf } from "./plan-rows";

const planOf = (l: SellerListing) => (l.format === "auction" ? "Auction" : curveName(l.curve));
const plural = (n: number, one: string, many: string) => (n === 0 ? `no ${many}` : `${n} ${n === 1 ? one : many}`);

// Your listings in one tab as a two-line list (2026-10-17, option 1 of three on the design canvas): photo, title,
// and the plan with views and messages under it; the price on the right with what happens next under it.
// Each row opens that listing at /sell/[id].
export function ListingsList({ rows, highlightId, now }: { rows: SellerListing[]; highlightId: string | null; now: number }) {
  return (
    <ul className="overflow-hidden rounded-2xl ring-1 ring-black/[0.09]">
      {rows.map((l) => {
        const next = nextOf(l, now);
        const price = currentPrice(l, now);
        return (
          <li key={l.id} className="border-t border-black/[0.07] first:border-t-0">
            <Link
              href={`/sell/${l.id}`}
              className={`flex items-center gap-3 px-3 py-3 outline-none transition-colors focus-visible:bg-[#f7f6f4] sm:gap-4 sm:px-4 ${
                l.id === highlightId ? "bg-[#f8f5ff]" : "hover:bg-[#fbfaf9]"
              }`}
            >
              <span aria-hidden="true" className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-[#efece8] sm:w-16">
                <SellerPhoto {...coverOf(l)} title={l.title} category={l.category} sizes="64px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-medium text-ink">{l.title}</span>
                <span className="mt-0.5 flex min-w-0 items-center gap-2 text-[13px] text-[#5c566b]">
                  <span className="shrink-0 rounded-full bg-[#f3f1ee] px-2 py-px text-[12px] font-semibold text-[#3f3a4b]">{planOf(l)}</span>
                  <span className="truncate">
                    {plural(l.views, "view", "views")}, {plural(l.messages, "message", "messages")}
                  </span>
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className={`block text-[18px] font-semibold tabular-nums ${l.status === "free" ? "text-plum" : "text-ink"}`}>
                  {l.status === "free" ? "Free" : `$${price}`}
                </span>
                <span className={`block text-[13px] ${next.drop ? "font-semibold text-[#5b21b6]" : "text-[#5c566b]"}`}>{next.text}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-[#a29bb3]" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
