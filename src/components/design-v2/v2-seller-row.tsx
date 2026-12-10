"use client";

import Link from "next/link";

import { Avatar } from "../profile/avatar";
import { replyLabel } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { RatingInline } from "../profile/rating-inline";
import { v2Button } from "./v2-ui";

// Design v2 seller row at the foot of the listing panel: photo, name with the seller rating, then class year and reply
// time on their own lines, and an outlined View profile button.
export function V2SellerRow({ id }: { id: string }) {
  const { ready, person, summary } = useProfiles();
  if (!ready) return <div className="h-14 animate-pulse rounded-[8px] bg-(--gg-sunken)" aria-hidden="true" />;
  const p = person(id);
  const lines = [p.classYear ? `Class of ${p.classYear}` : null, replyLabel(p.replyMins)].filter(Boolean);
  return (
    <div className="flex items-center gap-3.5">
      <Avatar name={p.name} photo={p.photo} size={44} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-[15px]">
          <span className="font-semibold">{p.name}</span>
          <RatingInline summary={summary(id, "seller")} label="seller rating" className="text-[13px]" />
        </p>
        {lines.map((l) => (
          <p key={l} className="mt-0.5 text-[13px] leading-snug text-(--gg-muted)">
            {l}
          </p>
        ))}
      </div>
      <Link href={`/u/${id}`} className={`${v2Button("secondary", "sm")} shrink-0`}>
        View profile
      </Link>
    </div>
  );
}
