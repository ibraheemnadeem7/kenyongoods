"use client";

import { useState } from "react";

import type { Rating, Role, Summary } from "@/components/profile/people";

import { ReviewCard } from "./review-card";
import { Segmented } from "./segmented";
import { Stars } from "./stars";
import { ui } from "./ui";

// Reviews on a profile, minimal (2026-11-08): As a seller / As a buyer, one line with the average, stars and count,
// then the reviews as a plain list (5 shown, "Show all" for the rest).
export function ReviewsSection({ role, onRole, reviews, asSeller, asBuyer, first }: { role: Role; onRole: (r: Role) => void; reviews: Rating[]; asSeller: Summary; asBuyer: Summary; first: string }) {
  const [all, setAll] = useState(false);
  const shown = reviews.filter((r) => r.toRole === role).sort((a, b) => b.at - a.at);
  const s = role === "seller" ? asSeller : asBuyer;

  return (
    <div>
      <Segmented<Role>
        label="Reviews as a seller or as a buyer"
        options={[
          { key: "seller", label: "As a seller", count: asSeller.count },
          { key: "buyer", label: "As a buyer", count: asBuyer.count },
        ]}
        value={role}
        onChange={(r) => {
          onRole(r);
          setAll(false);
        }}
      />

      <p className="mt-5 flex items-center gap-2 text-[16px]">
        {s.avg === null ? (
          <span className="text-km-text-3">No ratings yet</span>
        ) : (
          <>
            <span className="font-km-display text-[28px] font-bold leading-8 tabular-nums">{s.avg.toFixed(1)}</span>
            <Stars value={s.avg} size={16} />
            <span className="text-km-text-3">
              · {s.count} rating{s.count === 1 ? "" : "s"}
            </span>
          </>
        )}
      </p>

      {shown.length ? (
        <ul className="mt-2 max-w-[720px] divide-y divide-km-line">
          {(all ? shown : shown.slice(0, 5)).map((r) => (
            <ReviewCard key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-[16px] text-km-text-3">
          No reviews of {first} as a {role} yet.
        </p>
      )}

      {shown.length > 5 && !all ? (
        <button type="button" onClick={() => setAll(true)} className={`mt-2 ${ui.secondaryPill}`}>
          Show all {shown.length}
        </button>
      ) : null}
      <p className={`mt-4 ${ui.meta}`}>Only the buyer and seller of a completed sale can rate each other, once each, within 14 days.</p>
    </div>
  );
}
