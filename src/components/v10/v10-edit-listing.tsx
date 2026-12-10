"use client";

import Link from "next/link";

import { useMarket } from "@/components/market/market-store";
import { ME } from "@/components/seller/seller-data";

import { useV10Base } from "./use-v10-base";
import { V10ListingForm } from "./v10-listing-form";
import { v } from "./v10-ui";

// /v2/sell/[id]/edit: the v10 listing form filled in from one of your listings. Sold listings and other people's
// listings can't be edited.
export function V10EditListing({ id }: { id: string }) {
  const base = useV10Base();
  const { now, listings } = useMarket();
  if (now === null) return <div aria-hidden="true" className="mx-auto h-64 max-w-[45rem] animate-pulse rounded-xl bg-zinc-100" />;
  const listing = listings.find((l) => l.id === id && l.sellerId === ME);
  if (!listing || listing.status === "sold") {
    return (
      <div className="py-16 text-center">
        <p className="text-sm font-medium">{listing ? "This listing has sold, so it can't be edited." : "We couldn't find that listing."}</p>
        <Link href={`${base}/sell`} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
          Back to your listings
        </Link>
      </div>
    );
  }
  return <V10ListingForm key={listing.id} editing={listing} now={now} />;
}
