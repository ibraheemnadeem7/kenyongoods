"use client";

import { useState } from "react";

import { agoText, type Impact } from "@/lib/market/impact";

import { CategoryIcon } from "./category-icon";

// The impact page's live feed, like #TeamTrees' leaderboard with "Most recent" and "Most trees" tabs: what just
// found a new home, or which dorms have kept the most out of the dumpster. No names: every save is anonymous.
export function ImpactFeed({ impact, now }: { impact: Impact; now: number }) {
  const [tab, setTab] = useState<"recent" | "dorms">("dorms"); // Top dorms first: "See the top dorms" lands here
  const [more, setMore] = useState(false);
  const recent = impact.recent.slice(0, more ? 20 : 6);
  const top = impact.dorms[0]?.pounds ?? 1;
  const tabBtn = (key: "recent" | "dorms", label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === key}
      onClick={() => setTab(key)}
      className={`h-11 border-b-[3px] px-1 text-[16px] font-bold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-impact-navy ${
        tab === key ? "border-impact-orange text-impact-navy" : "border-transparent text-km-text-3 hover:text-impact-navy"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section id="feed" aria-labelledby="feed-title" className="min-w-0 scroll-mt-24">
      <h2 id="feed-title" className="text-[28px] font-black uppercase leading-8 text-impact-navy sm:text-[32px] sm:leading-9">
        Leaderboard
      </h2>
      <div role="tablist" aria-label="Leaderboard" className="mt-3 flex gap-6 border-b border-[#e3e8ef]">
        {tabBtn("dorms", "Top dorms")}
        {tabBtn("recent", "Most recent")}
      </div>

      {tab === "recent" ? (
        <>
          <ul className="divide-y divide-[#e3e8ef]">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center gap-4 py-4">
                <CategoryIcon category={s.category} size={48} tone="bg-[#eef3e4]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[16px] font-bold text-impact-navy">
                    {s.price === 0 ? `Free ${s.title.toLowerCase()} got claimed` : `${s.title} found a new home`}
                  </p>
                  <p className="truncate text-[14px] font-medium text-km-text-3">
                    {s.where} · {s.price === 0 ? "Given away" : `Sold for $${s.price}`} · {agoText(s.at, now)}
                  </p>
                </div>
                <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-impact-leaf px-3 text-[14px] font-black tabular-nums text-white">
                  +{s.pounds} lb
                </span>
              </li>
            ))}
          </ul>
          {impact.recent.length > 6 ? (
            <button
              type="button"
              onClick={() => setMore(!more)}
              className="mt-3 h-11 rounded-full border-2 border-impact-navy px-6 text-[15px] font-bold text-impact-navy outline-none transition-colors hover:bg-impact-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-impact-navy"
            >
              {more ? "Show less" : "Show more"}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <ol className="divide-y divide-[#e3e8ef]">
            {impact.dorms.map((d, i) => (
              <li key={d.dorm} className="flex items-center gap-4 py-4">
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-full text-[18px] font-black ${
                    i === 0 ? "bg-impact-orange text-white" : "bg-[#eef1f5] text-impact-navy"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex justify-between gap-3 text-[16px] font-bold text-impact-navy">
                    <span>{d.dorm}</span>
                    <span className="font-black tabular-nums">{d.pounds.toLocaleString("en-US")} lb</span>
                  </p>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eef1f5]" aria-hidden="true">
                    <div className="h-full rounded-full bg-impact-leaf-light" style={{ width: `${Math.max(4, (d.pounds / top) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-[14px] font-medium text-km-text-3">
                    {d.items} {d.items === 1 ? "thing" : "things"} passed on
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[14px] font-medium text-km-text-3">Books are listed by class, not dorm, so they count in the total but not here.</p>
        </>
      )}
    </section>
  );
}
