"use client";

import { useState } from "react";

import type { ToRate } from "@/components/profile/profile-context";
import { shortDate } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { coverOf } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";

import { V10RateDialog } from "./v10-rate-dialog";
import { v } from "./v10-ui";

// On your own profile, in the v10 look: trades you can still rate, soonest deadline first, in one card.
export function V10PendingRatings() {
  const { pending, person } = useProfiles();
  const [open, setOpen] = useState<ToRate | null>(null);
  if (!pending.length) return null;

  return (
    <section aria-labelledby="v10-to-rate-h" className={`${v.card} p-5`}>
      <h2 id="v10-to-rate-h" className="text-base font-semibold text-zinc-900">
        Rate your recent trades
      </h2>
      <p className="mt-1 text-sm text-zinc-500">You have 14 days after a sale. Ratings show on the other person&rsquo;s profile.</p>
      <ul className="mt-3 divide-y divide-zinc-200 rounded-lg border border-zinc-200">
        {pending.map((x) => {
          const other = person(x.otherId);
          const first = other.name.split(" ")[0];
          return (
            <li key={x.sale.id} className="flex items-center gap-3 px-3 py-2.5">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100">
                <ListingPhoto {...coverOf({ photos: x.sale.photo ? [x.sale.photo] : [] })} title={x.sale.title} category={x.sale.category} sizes="40px" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900">{x.sale.title}</p>
                <p className="truncate text-[13px] text-zinc-500">
                  {x.otherRole === "seller" ? "Bought from" : "Sold to"} {other.name} · rate by {shortDate(x.deadline)}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(x)} className={`${v.btn} ${v.primary} ${v.sm}`}>
                <span>
                  Rate<span className="hidden sm:inline"> {first}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {open ? <V10RateDialog open={open} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}
