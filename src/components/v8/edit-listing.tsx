"use client";

import Link from "next/link";

import { useMarket } from "@/components/market/market-store";
import { ME } from "@/components/seller/seller-data";

import { ListingForm } from "./listing-form";
import { ui } from "./ui";

// /sell/[id]/edit: the listing form, filled in from one of your listings. Sold listings and other people's
// listings can't be edited (docs/feature-inventory.md 4.4).
export function EditListing({ id }: { id: string }) {
  const { now, listings } = useMarket();
  if (now === null) return <div aria-hidden="true" className="mx-auto mt-8 h-64 max-w-[720px] rounded-km-panel bg-km-skeleton" />;

  const listing = listings.find((l) => l.id === id && l.sellerId === ME);
  if (!listing || listing.status === "sold") {
    return (
      <div className="py-16 text-center">
        <p className={ui.h3}>{listing ? "This listing has sold, so it can't be edited." : "We couldn't find that listing."}</p>
        <Link href="/sell" className={`mt-4 ${ui.secondaryPill}`}>
          Back to your listings
        </Link>
      </div>
    );
  }
  return <ListingForm key={listing.id} editing={listing} now={now} />;
}
