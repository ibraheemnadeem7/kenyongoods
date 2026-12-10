"use client";

import { Sprout, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useImpact } from "@/components/market/use-impact";
import { MINI_FRIDGE_LB } from "@/lib/market/impact";

// The green strip across the top of every page (yellow until 2026-11-30; the shape is Weee!'s "Get $120 in coupons"),
// with the live impact count: how many pounds Kenyon has kept out of the dumpster, what that's as heavy as (wider
// screens), and a link to /impact. Until anything has been kept out (0 lb, or still loading) it asks people to list
// their books instead, so a new site doesn't advertise "0 lb". Closing it hides it while you move around the site; a refresh shows it again.
// Lives for one page load: module state, not storage.
let closedThisLoad = false;

export function V9PromoBar() {
  const { impact } = useImpact();
  const [open, setOpen] = useState(() => !closedThisLoad);
  const fridges = impact ? Math.round(impact.pounds / MINI_FRIDGE_LB) : 0;
  const counted = !!impact && impact.pounds > 0;

  if (!open) return null;
  return (
    <div className="relative bg-(--w-free) text-white">
      <div className="flex min-h-12 items-center justify-center gap-3 px-12 py-2 text-center">
        <span aria-hidden="true" className="hidden size-7 shrink-0 items-center justify-center rounded-full border-2 border-white sm:flex">
          <Sprout className="size-3.5" strokeWidth={2.5} />
        </span>
        {counted ? (
          <p className="text-[15px] font-bold sm:text-[16px]">
            <span className="tabular-nums">{impact.pounds.toLocaleString("en-US")} lb</span> kept out of the dumpster
            {fridges > 1 ? <span className="hidden font-medium md:inline"> · as heavy as {fridges} mini fridges</span> : null}.{" "}
            <Link href="/impact" className="underline underline-offset-2">
              See our impact
            </Link>
          </p>
        ) : (
          <p className="text-[15px] font-bold sm:text-[16px]">
            Keep it at Kenyon. List your books before you leave.{" "}
            <Link href="/sell/new" className="underline underline-offset-2">
              Create a listing
            </Link>
          </p>
        )}
      </div>
      <button
        type="button"
        aria-label="Close banner"
        onClick={() => {
          closedThisLoad = true;
          setOpen(false);
        }}
        className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full outline-none hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
