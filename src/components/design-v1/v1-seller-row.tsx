"use client";

import Link from "next/link";

import { Avatar } from "../profile/avatar";
import { replyLabel } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { RatingInline } from "../profile/rating-inline";

// Design v1 seller row: photo, name, seller rating, class year and reply time on the left, an outlined View profile button on the right.
export function V1SellerRow({ id }: { id: string }) {
  const { ready, person, summary } = useProfiles();
  if (!ready) return <div className="h-14 animate-pulse rounded-[4px] bg-[#f3f3f3]" aria-hidden="true" />;
  const p = person(id);
  const reply = replyLabel(p.replyMins);
  return (
    <div className="flex items-center gap-3">
      <Avatar name={p.name} photo={p.photo} size={48} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-[15px]">
          <span className="font-bold">{p.name}</span>
          <RatingInline summary={summary(id, "seller")} label="seller rating" className="text-[14px]" />
        </p>
        <p className="mt-0.5 text-[13px] leading-snug text-[#707070]">
          {[p.classYear ? `Class of ${p.classYear}` : null, reply].filter(Boolean).join(" · ")}
        </p>
      </div>
      <Link
        href={`/u/${id}`}
        className="flex h-10 shrink-0 items-center rounded-[4px] border border-[#111111] px-4 text-[14px] font-semibold outline-none transition-colors hover:bg-[#f5f5f5] focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
      >
        View profile
      </Link>
    </div>
  );
}
