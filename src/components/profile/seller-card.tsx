"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { Avatar } from "./avatar";
import { monthYear, replyLabel } from "./people";
import { useProfiles } from "./profile-store";
import { RatingInline } from "./rating-inline";
import { VerifiedBadge } from "./verified-badge";

// On a listing page: who's selling it, their seller rating, how fast they reply and how long they've been here.
// The whole card opens their profile.
export function SellerCard({ id }: { id: string }) {
  const { ready, person, summary } = useProfiles();
  if (!ready) return <div className="h-[92px] animate-pulse rounded-2xl bg-[#f7f6f4]" aria-hidden="true" />;
  const p = person(id);
  const reply = replyLabel(p.replyMins);
  return (
    <Link
      href={`/u/${id}`}
      className="group flex items-center gap-3.5 rounded-2xl bg-white p-4 ring-1 ring-black/[0.09] outline-none transition hover:ring-black/25 focus-visible:ring-2 focus-visible:ring-plum"
    >
      <Avatar name={p.name} photo={p.photo} size={52} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[13px] text-[#5c566b]">Sold by</span>
          <span className="text-[16px] font-semibold text-ink group-hover:underline">{p.name}</span>
          <VerifiedBadge small />
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-[#5c566b]">
          <RatingInline summary={summary(id, "seller")} label="seller rating" className="text-[13px]" />
          {reply ? <span>{reply}</span> : null}
          <span>Member since {monthYear(p.joinedAt)}</span>
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-[#5c566b]" aria-hidden="true" />
    </Link>
  );
}
