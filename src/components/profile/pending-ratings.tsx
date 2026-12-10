"use client";

import { useState } from "react";

import { SellerPhoto } from "../seller/seller-photo";
import { coverOf } from "../seller/seller-data";
import { shortDate } from "./people";
import { useProfiles, type ToRate } from "./profile-store";
import { RateDialog } from "./rate-dialog";

// On your own profile: trades you can still rate, soonest deadline first.
export function PendingRatings() {
  const { pending, person } = useProfiles();
  const [open, setOpen] = useState<ToRate | null>(null);
  if (!pending.length) return null;

  return (
    <section aria-labelledby="to-rate-h" className="mb-6 rounded-2xl bg-[#f4efff] p-4 sm:p-5">
      <h2 id="to-rate-h" className="text-[16px] font-semibold text-ink">
        Rate your recent trades
      </h2>
      <p className="text-[13px] text-[#5c566b]">You have 14 days after a sale. Ratings show on the other person&rsquo;s profile.</p>
      <ul className="mt-3 space-y-2">
        {pending.map((x) => {
          const other = person(x.otherId);
          const first = other.name.split(" ")[0];
          return (
            <li key={x.sale.id} className="flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-black/[0.06]">
              <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-[#efece8]">
                <SellerPhoto {...coverOf({ photos: x.sale.photo ? [x.sale.photo] : [] })} title={x.sale.title} category={x.sale.category} sizes="56px" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-ink">{x.sale.title}</p>
                <p className="truncate text-[13px] text-[#5c566b]">
                  {x.otherRole === "seller" ? "Bought from" : "Sold to"} {other.name} · rate by {shortDate(x.deadline)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(x)}
                className="flex h-10 shrink-0 items-center rounded-full bg-plum px-4 text-[14px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
              >
                Rate<span className="sr-only sm:not-sr-only">&nbsp;{first}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {open ? <RateDialog open={open} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}
