"use client";

import { useState } from "react";

import { CategoryIcon } from "@/components/v8/category-icon";
import { agoText, type Impact } from "@/lib/market/impact";

import { V10Segmented } from "./v10-segmented";
import { v } from "./v10-ui";

// The impact page's leaderboard in the v10 look: Top dorms / Most recent tabs. Dorms get a rank number and a purple
// bar; recent saves get the category drawing and a green "+12 lb" badge. No names: every save is anonymous.
export function V10ImpactBoard({ impact, now }: { impact: Impact; now: number }) {
  const [tab, setTab] = useState<"recent" | "dorms">("dorms");
  const [more, setMore] = useState(false);
  const recent = impact.recent.slice(0, more ? 20 : 6);
  const top = impact.dorms[0]?.pounds ?? 1;

  return (
    <section id="feed" aria-labelledby="v10-feed-title" className="min-w-0 scroll-mt-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="v10-feed-title" className="text-sm font-semibold text-zinc-900">
          Leaderboard
        </h2>
        <V10Segmented<"recent" | "dorms">
          label="Leaderboard"
          options={[
            { key: "dorms", label: "Top dorms" },
            { key: "recent", label: "Most recent" },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {tab === "recent" ? (
        <>
          <ul className="mt-3 divide-y divide-zinc-200">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <CategoryIcon category={s.category} size={40} tone="bg-zinc-100" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">{s.price === 0 ? `Free ${s.title.toLowerCase()} got claimed` : `${s.title} found a new home`}</p>
                  <p className="truncate text-[13px] text-zinc-500">
                    {s.where} · {s.price === 0 ? "Given away" : `Sold for $${s.price}`} · {agoText(s.at, now)}
                  </p>
                </div>
                <span className="inline-flex h-6 shrink-0 items-center rounded-md border border-green-200 bg-green-50 px-2 text-[12px] font-medium tabular-nums text-green-700">+{s.pounds} lb</span>
              </li>
            ))}
          </ul>
          {impact.recent.length > 6 ? (
            <button type="button" onClick={() => setMore(!more)} className={`${v.btn} ${v.outline} ${v.sm} mt-2`}>
              {more ? "Show less" : "Show more"}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <ol className="mt-3 divide-y divide-zinc-200">
            {impact.dorms.map((d, i) => (
              <li key={d.dorm} className="flex items-center gap-3 py-3">
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-md border text-sm font-semibold tabular-nums ${i === 0 ? "border-(--w-brand) bg-(--w-brand) text-white" : "border-zinc-200 bg-white text-zinc-600"}`}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between gap-3 text-sm font-medium text-zinc-900">
                    <span>{d.dorm}</span>
                    <span className="tabular-nums">{d.pounds.toLocaleString("en-US")} lb</span>
                  </p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100" aria-hidden="true">
                    <div className="h-full rounded-full bg-(--w-brand)" style={{ width: `${Math.max(4, (d.pounds / top) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-[12px] text-zinc-500">
                    {d.items} {d.items === 1 ? "thing" : "things"} passed on
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[13px] text-zinc-500">Books are listed by class, not dorm, so they count in the total but not here.</p>
        </>
      )}
    </section>
  );
}
