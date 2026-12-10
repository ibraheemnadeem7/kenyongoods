"use client";

import { useState } from "react";

import { CategoryIcon } from "@/components/v8/category-icon";
import { agoText, type Impact } from "@/lib/market/impact";

import { w } from "./v9-ui";

// The impact page's leaderboard in the v9 look: pill tabs for Top dorms and Most recent. Dorms get a rank circle
// (first place in the banner yellow) and a purple bar; recent saves get the category illustration and a green
// "+12 lb". No names: every save is anonymous.
export function V9ImpactBoard({ impact, now }: { impact: Impact; now: number }) {
  const [tab, setTab] = useState<"recent" | "dorms">("dorms"); // Top dorms first: "See the top dorms" lands here
  const [more, setMore] = useState(false);
  const recent = impact.recent.slice(0, more ? 20 : 6);
  const top = impact.dorms[0]?.pounds ?? 1;
  const tabBtn = (key: "recent" | "dorms", label: string) => (
    <button type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`${w.chip} ${tab === key ? w.chipOn : w.chipOff}`}>
      {label}
    </button>
  );

  return (
    <section id="feed" aria-labelledby="feed-title" className="min-w-0 scroll-mt-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="feed-title" className={w.h2}>
          Leaderboard
        </h2>
        <div role="tablist" aria-label="Leaderboard" className="flex gap-2">
          {tabBtn("dorms", "Top dorms")}
          {tabBtn("recent", "Most recent")}
        </div>
      </div>

      {tab === "recent" ? (
        <>
          <ul className="mt-3 divide-y divide-(--w-line)">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center gap-4 py-3.5">
                <CategoryIcon category={s.category} size={48} tone="bg-(--w-tile)" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[16px] font-medium">{s.price === 0 ? `Free ${s.title.toLowerCase()} got claimed` : `${s.title} found a new home`}</p>
                  <p className="truncate text-[14px] text-(--w-muted)">
                    {s.where} · {s.price === 0 ? "Given away" : `Sold for $${s.price}`} · {agoText(s.at, now)}
                  </p>
                </div>
                <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-(--w-free-tint) px-3 text-[14px] font-semibold tabular-nums text-(--w-free)">
                  +{s.pounds} lb
                </span>
              </li>
            ))}
          </ul>
          {impact.recent.length > 6 ? (
            <button
              type="button"
              onClick={() => setMore(!more)}
              className={`mt-3 h-11 rounded-full border-2 border-(--w-brand) px-6 text-[15px] font-semibold text-(--w-brand) hover:bg-(--w-tint) ${w.focus}`}
            >
              {more ? "Show less" : "Show more"}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <ol className="mt-3 divide-y divide-(--w-line)">
            {impact.dorms.map((d, i) => (
              <li key={d.dorm} className="flex items-center gap-4 py-3.5">
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-full text-[17px] font-semibold ${i === 0 ? "bg-(--w-promo) text-(--w-ink)" : "bg-(--w-tile) text-(--w-ink-2)"}`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between gap-3 text-[16px] font-medium">
                    <span>{d.dorm}</span>
                    <span className="font-semibold tabular-nums text-(--w-brand)">{d.pounds.toLocaleString("en-US")} lb</span>
                  </p>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-(--w-tile)" aria-hidden="true">
                    <div className="h-full rounded-full bg-(--w-cta)" style={{ width: `${Math.max(4, (d.pounds / top) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-[14px] text-(--w-muted)">
                    {d.items} {d.items === 1 ? "thing" : "things"} passed on
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[14px] text-(--w-muted)">Books are listed by class, not dorm, so they count in the total but not here.</p>
        </>
      )}
    </section>
  );
}
