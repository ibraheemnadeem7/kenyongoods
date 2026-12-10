"use client";

import Link from "next/link";

import { useMarket } from "../market/market-store";
import { NewListingForm } from "./new/new-listing-form";
import { ME } from "./seller-data";

// /sell/[id]/edit: the listing form, filled in from one of your listings. Sold listings and other people's
// listings can't be edited.
export function EditListing({ id }: { id: string }) {
  const { now, listings } = useMarket();
  if (now === null) return <div className="mx-auto mt-8 h-96 max-w-[760px] animate-pulse rounded-2xl bg-[#f7f6f4]" aria-hidden="true" />;

  const listing = listings.find((l) => l.id === id && l.sellerId === ME);
  if (!listing || listing.status === "sold") {
    return (
      <div className="mx-auto mt-12 max-w-[760px] rounded-2xl bg-[#f7f6f4] px-6 py-12 text-center">
        <p className="text-[16px] font-medium text-ink">{listing ? "This listing has sold, so it can't be edited." : "We couldn't find that listing."}</p>
        <Link href="/sell" className="mt-3 inline-flex text-[15px] font-semibold text-plum underline-offset-4 hover:underline">
          Back to your listings
        </Link>
      </div>
    );
  }
  return <NewListingForm key={listing.id} editing={listing} now={now} />;
}
