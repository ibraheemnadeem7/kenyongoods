"use client";

import { useState } from "react";

import type { Rating, Role, Summary } from "@/components/profile/people";

import { V10ReviewCard } from "./v10-review-card";
import { V10Segmented } from "./v10-segmented";
import { V10Stars } from "./v10-stars";
import { v } from "./v10-ui";

// Reviews on a profile in the v10 look: As a seller / As a buyer tabs, one line with the average, stars and count,
// then the reviews as a list (5 shown, "Show all" for the rest).
export function V10ReviewsSection({ role, onRole, reviews, asSeller, asBuyer, first }: { role: Role; onRole: (r: Role) => void; reviews: Rating[]; asSeller: Summary; asBuyer: Summary; first: string }) {
  const [all, setAll] = useState(false);
  const shown = reviews.filter((r) => r.toRole === role).sort((a, b) => b.at - a.at);
  const s = role === "seller" ? asSeller : asBuyer;

  return (
    <div>
      <V10Segmented<Role>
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

      <p className="mt-4 flex items-center gap-2 text-sm">
        {s.avg === null ? (
          <span className="text-zinc-500">No ratings yet</span>
        ) : (
          <>
            <span className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900">{s.avg.toFixed(1)}</span>
            <V10Stars value={s.avg} size={16} />
            <span className="text-zinc-500">
              · {s.count} rating{s.count === 1 ? "" : "s"}
            </span>
          </>
        )}
      </p>

      {shown.length ? (
        <ul className="mt-1 max-w-[720px] divide-y divide-zinc-200">
          {(all ? shown : shown.slice(0, 5)).map((r) => (
            <V10ReviewCard key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-zinc-500">
          No reviews of {first} as a {role} yet.
        </p>
      )}

      {shown.length > 5 && !all ? (
        <button type="button" onClick={() => setAll(true)} className={`${v.btn} ${v.outline} ${v.sm} mt-2`}>
          Show all {shown.length}
        </button>
      ) : null}
      <p className="mt-4 text-[13px] text-zinc-500">Only the buyer and seller of a completed sale can rate each other, once each, within 14 days.</p>
    </div>
  );
}
