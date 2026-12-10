"use client";

import { useState } from "react";

import type { ToRate } from "@/components/profile/profile-context";
import { shortDate } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { coverOf } from "@/components/seller/seller-data";

import { ListingPhoto } from "./listing-photo";
import { RateDialog } from "./rate-dialog";
import { ui } from "./ui";

// On your own profile: trades you can still rate, soonest deadline first (docs/feature-inventory.md 4.9), in the
// one promo-colored card the page gets.
export function PendingRatings() {
  const { pending, person } = useProfiles();
  const [open, setOpen] = useState<ToRate | null>(null);
  if (!pending.length) return null;

  return (
    <section aria-labelledby="to-rate-h" className="rounded-km-panel bg-km-promo p-5">
      <h2 id="to-rate-h" className={ui.h3}>
        Rate your recent trades
      </h2>
      <p className="mt-1 text-[14px] text-km-text-2">You have 14 days after a sale. Ratings show on the other person&rsquo;s profile.</p>
      <ul className="mt-3 divide-y divide-black/10">
        {pending.map((x) => {
          const other = person(x.otherId);
          const first = other.name.split(" ")[0];
          return (
            <li key={x.sale.id} className="flex items-center gap-3 py-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-km-input bg-white">
                <ListingPhoto {...coverOf({ photos: x.sale.photo ? [x.sale.photo] : [] })} title={x.sale.title} category={x.sale.category} sizes="48px" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-medium">{x.sale.title}</p>
                <p className="truncate text-[14px] text-km-text-2">
                  {x.otherRole === "seller" ? "Bought from" : "Sold to"} {other.name} · rate by {shortDate(x.deadline)}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(x)} className={ui.primaryPill}>
                Rate<span className="hidden sm:inline">&nbsp;{first}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {open ? <RateDialog open={open} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}
