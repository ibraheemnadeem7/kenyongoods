"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useMarket } from "../../market/market-store";
import { ME } from "../seller-data";
import { ListingView } from "./listing-view";

// /sell/[id]: one of your listings, opened from the table on /sell. "Back to listings" returns to the same tab.
export function SellerListingPage({ id }: { id: string }) {
  const { now, listings } = useMarket();
  const router = useRouter();

  const back = (
    <Link href="/sell" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to listings
    </Link>
  );

  if (now === null) {
    return (
      <div>
        {back}
        <div className="mt-5 grid gap-6 md:grid-cols-2" aria-hidden="true">
          <div className="aspect-[4/3] animate-pulse rounded-xl bg-[#f7f6f4]" />
          <div className="h-80 animate-pulse rounded-2xl bg-[#f7f6f4]" />
        </div>
      </div>
    );
  }

  const item = listings.find((l) => l.id === id && l.sellerId === ME);
  return (
    <div>
      <Link
        href={item ? `/sell?tab=${item.status}` : "/sell"}
        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to listings
      </Link>
      <div className="mt-5">
        {item ? (
          <ListingView key={item.id} item={item} now={now} onRemoved={() => router.push("/sell")} />
        ) : (
          <div className="rounded-2xl bg-[#f7f6f4] px-6 py-12 text-center">
            <p className="text-[16px] font-medium text-ink">We couldn&rsquo;t find that listing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
