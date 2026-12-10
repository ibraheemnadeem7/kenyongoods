"use client";

import { CalendarDays, Clock, Gift, Lock, Pencil, Tag } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ME } from "../seller/seller-data";
import { Avatar } from "./avatar";
import { BlockButton } from "./block-button";
import { MessageButton } from "./message-button";
import { monthYear, replyLabel, type Person, type Summary } from "./people";
import { RatingInline } from "./rating-inline";
import { VerifiedBadge } from "./verified-badge";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-black/[0.06] py-2.5 last:border-b-0">
      <span className="flex size-5 shrink-0 items-center justify-center text-[#5c566b]" aria-hidden="true">
        {icon}
      </span>
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0 flex-1 text-[14px] text-ink">{children}</dd>
    </div>
  );
}

// The left side of a profile: photo, name, Verified badge, class year and dorm, bio, ratings as seller and as
// buyer, track record, reply time, member since, and Message / Block (or Edit profile on your own).
export function ProfileCard({
  p,
  asSeller,
  asBuyer,
  sold,
  gaveAway,
  onReviews,
}: {
  p: Person;
  asSeller: Summary;
  asBuyer: Summary;
  sold: number;
  gaveAway: number;
  onReviews: (role: "seller" | "buyer") => void;
}) {
  const mine = p.id === ME;
  const facts = [p.classYear ? `Class of ${p.classYear}` : null, p.dorm ? `Lives in ${p.dorm}` : null].filter(Boolean).join(" · ");
  const reply = replyLabel(p.replyMins);
  const rating = (s: Summary, role: "seller" | "buyer") => (
    <button
      type="button"
      onClick={() => onReviews(role)}
      className="flex w-full items-center justify-between gap-3 rounded-lg text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum"
      aria-label={s.count ? `As a ${role}: ${s.avg?.toFixed(1)} out of 5 from ${s.count} review${s.count === 1 ? "" : "s"}. See reviews.` : `As a ${role}: no reviews yet`}
    >
      <span className="text-[#3f3a4b]">As a {role}</span>
      <RatingInline summary={s} />
    </button>
  );

  return (
    <section aria-labelledby="profile-name" className="rounded-2xl bg-[#f7f6f4] p-5 sm:p-6">
      <div className="flex items-center gap-4 lg:flex-col lg:items-start">
        <Avatar name={p.name} photo={p.photo} size={88} />
        <div className="min-w-0">
          <h1 id="profile-name" className="truncate text-[26px] font-semibold leading-tight tracking-[-0.03em] text-ink">
            {p.name}
          </h1>
          <div className="mt-1.5">
            <VerifiedBadge />
          </div>
        </div>
      </div>
      {facts ? <p className="mt-4 text-[14px] font-medium text-[#3f3a4b]">{facts}</p> : null}
      {p.bio ? <p className="mt-2 break-words text-[15px] leading-relaxed text-[#3f3a4b]">{p.bio}</p> : mine ? <p className="mt-2 text-[14px] text-[#5c566b]">No bio yet.</p> : null}

      <div className="mt-4 space-y-1.5 rounded-xl bg-white px-3.5 py-3 text-[14px] ring-1 ring-black/[0.06]">
        {rating(asSeller, "seller")}
        {rating(asBuyer, "buyer")}
      </div>

      <dl className="mt-3">
        <Row icon={<Tag className="size-4" />} label="Sold">
          {sold ? `Sold ${sold} item${sold === 1 ? "" : "s"}` : "Nothing sold yet"}
        </Row>
        <Row icon={<Gift className="size-4" />} label="Given away">
          {gaveAway ? `Gave away ${gaveAway} item${gaveAway === 1 ? "" : "s"} free` : "No free giveaways yet"}
        </Row>
        <Row icon={<Clock className="size-4" />} label="Reply time">
          {reply ?? "No replies to go on yet"}
        </Row>
        <Row icon={<CalendarDays className="size-4" />} label="Member since">
          Member since {monthYear(p.joinedAt)}
        </Row>
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        {mine ? (
          <Link
            href="/profile/edit"
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-5 text-[15px] font-semibold text-white outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
          >
            <Pencil className="size-4" aria-hidden="true" />
            Edit profile
          </Link>
        ) : (
          <>
            <MessageButton id={p.id} name={p.name} />
            <BlockButton id={p.id} name={p.name} />
          </>
        )}
      </div>
      {mine ? (
        <p className="mt-3 flex gap-2 text-[12px] leading-snug text-[#5c566b]">
          <Lock className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          This is how other students see you. Your email, phone number and room number are never shown.
        </p>
      ) : null}
    </section>
  );
}
