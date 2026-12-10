"use client";

import Link from "next/link";

import { useProfiles } from "@/components/profile/profile-store";

import { Avatar } from "./avatar";
import { RatingLine } from "./rating-line";
import { VerifiedBadge } from "./verified-badge";

// Who's selling, as one compact row (docs/theme-spec-v8.md 5.13): photo, name with the verified check, then
// the seller rating "4.5 ★ (2)" (reply time removed 2026-11-08). Opens their profile.
export function SellerRow({ id }: { id: string }) {
  const { ready, person, summary } = useProfiles();
  if (!ready) return <div aria-hidden="true" className="h-16 rounded-km-input bg-km-skeleton" />;
  const p = person(id);
  return (
    <Link href={`/u/${id}`} className="-mx-2 flex items-center gap-3 rounded-km-input px-2 py-2 outline-none transition-colors hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink">
      <Avatar name={p.name} photo={p.photo} size={48} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[16px] font-medium">
          <span className="truncate">{p.name}</span>
          <VerifiedBadge />
        </span>
        <span className="block truncate text-[14px] text-km-text-3">
          <RatingLine summary={summary(id, "seller")} label="seller rating" />
        </span>
      </span>
    </Link>
  );
}
