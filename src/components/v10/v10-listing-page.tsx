"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useV10Base } from "./use-v10-base";
import { V10ListingDetail } from "./v10-listing-detail";
import { v } from "./v10-ui";

// One listing as a full /v2 page (a shared link or a reload): "Back to the market", then the listing in a bordered card.
export function V10ListingPage({ id }: { id: string }) {
  const base = useV10Base();
  const router = useRouter();
  return (
    <div>
      <Link href={base || "/"} className={`inline-flex items-center gap-1.5 rounded-sm text-sm text-zinc-500 hover:text-zinc-900 ${v.focus}`}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to the market
      </Link>
      <div className={`${v.card} mt-4 overflow-hidden`}>
        <V10ListingDetail id={id} onBack={() => router.push(base || "/")} />
      </div>
    </div>
  );
}
