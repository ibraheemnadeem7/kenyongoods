"use client";

import { RatingInline } from "./rating-inline";
import { ReviewItem } from "./review-item";
import type { Rating, Role, Summary } from "./people";

// Reviews, split into "As a seller" and "As a buyer". Each side shows its average and the tags that came up most.
export function ProfileReviews({
  role,
  onRole,
  reviews,
  asSeller,
  asBuyer,
  first,
}: {
  role: Role;
  onRole: (r: Role) => void;
  reviews: Rating[];
  asSeller: Summary;
  asBuyer: Summary;
  first: string;
}) {
  const shown = reviews.filter((r) => r.toRole === role).sort((a, b) => b.at - a.at);
  const side = (r: Role, s: Summary) => {
    const on = role === r;
    return (
      <button
        type="button"
        role="tab"
        aria-selected={on}
        onClick={() => onRole(r)}
        className={`flex-1 rounded-2xl p-4 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-plum ${on ? "bg-[#f4efff] ring-2 ring-plum" : "bg-white ring-1 ring-black/[0.09] hover:ring-black/25"}`}
      >
        <span className="block text-[13px] font-semibold text-[#3f3a4b]">As a {r}</span>
        <span className="mt-1 block text-[20px]">
          <RatingInline summary={s} />
        </span>
        {s.tags.length ? (
          <span className="mt-2 flex flex-wrap gap-1">
            {s.tags.slice(0, 3).map((t) => (
              <span key={t.tag} className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-[#3f3a4b] ring-1 ring-black/[0.06]">
                {t.tag} <span className="tabular-nums text-[#5c566b]">×{t.count}</span>
              </span>
            ))}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div>
      <div role="tablist" aria-label="Reviews as a seller or as a buyer" className="flex gap-3">
        {side("seller", asSeller)}
        {side("buyer", asBuyer)}
      </div>
      {shown.length ? (
        <ul className="mt-4 rounded-2xl bg-white px-4 ring-1 ring-black/[0.09] sm:px-5">
          {shown.map((r) => (
            <ReviewItem key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl bg-[#f7f6f4] px-6 py-10 text-center text-[15px] text-[#3f3a4b]">
          No reviews of {first} as a {role} yet.
        </p>
      )}
      <p className="mt-3 text-[12px] text-[#5c566b]">Only the buyer and seller of a completed sale can rate each other, once each, within 14 days.</p>
    </div>
  );
}
