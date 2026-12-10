"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";

import type { Person, Summary } from "@/components/profile/people";
import { ME } from "@/components/seller/seller-data";

import { Avatar } from "./avatar";
import { MessageButton } from "./message-button";
import { RatingLine } from "./rating-line";
import { ui } from "./ui";
import { VerifiedBadge } from "./verified-badge";

// Top of a profile, kept minimal (2026-11-08, docs/theme-spec-v8.md 5.11): round photo, name with the verified
// check, one gray line (seller rating · class year · dorm), the bio, and one button: Message (Edit profile on your
// own). No photo banner, no stats box. Block is a quiet link at the bottom of the page.
export function ProfileHeader({ p, asSeller }: { p: Person; asSeller: Summary }) {
  const mine = p.id === ME;
  const facts = [p.classYear ? `Class of ${p.classYear}` : null, p.dorm].filter(Boolean);

  return (
    <section aria-labelledby="profile-name" className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
      <Avatar name={p.name} photo={p.photo} size={96} />
      <div className="min-w-0 flex-1">
        <h1 id="profile-name" className={`flex items-center gap-2 ${ui.h1}`}>
          {p.name}
          <VerifiedBadge size={22} />
        </h1>
        <p className="mt-1 text-[16px] text-km-text-3">
          <RatingLine summary={asSeller} label="seller rating" />
          {facts.map((f) => (
            <span key={f}> · {f}</span>
          ))}
        </p>
        {p.bio ? <p className="mt-2 max-w-xl text-[16px] text-km-text-2">{p.bio}</p> : null}
      </div>
      <div className="shrink-0">
        {mine ? (
          <Link href="/profile/edit" className={ui.secondaryPill}>
            <Pencil className="size-4" aria-hidden="true" />
            Edit profile
          </Link>
        ) : (
          <MessageButton id={p.id} name={p.name} />
        )}
      </div>
    </section>
  );
}
