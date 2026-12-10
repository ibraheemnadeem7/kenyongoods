"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { V9ListingDetail } from "./v9-listing-detail";
import { w } from "./v9-ui";

// One listing as a full page (a shared link or a reload): a way back, then the same panel as the pop-up on the page.
export function V9ListingPage({ id }: { id: string }) {
  const router = useRouter();
  return (
    <div className="pt-5">
      <Link href="/" className={`inline-flex h-10 items-center gap-2 rounded-full pr-3 text-[16px] font-semibold text-(--w-link) hover:underline ${w.focus}`}>
        <ArrowLeft className="size-5" aria-hidden="true" />
        Back to the market
      </Link>
      <div className="mt-3 overflow-hidden rounded-3xl border border-(--w-line) bg-white">
        <V9ListingDetail id={id} onBack={() => router.push("/")} />
      </div>
    </div>
  );
}
