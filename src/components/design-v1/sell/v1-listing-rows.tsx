"use client";

import Link from "next/link";
import { useState } from "react";

import { SellerPhoto } from "../../seller/seller-photo";
import { coverOf } from "../../seller/seller-data";
import type { ListingStats } from "../../seller/seller-stats";
import { V1Select } from "../v1-select";
import { v1StatusColor } from "./v1-status-split";

type SortKey = "views" | "viewsPerDay" | "messages" | "daysUp";
const sorts: { key: SortKey; label: string; value: (r: ListingStats) => number; show: (r: ListingStats) => string; unit: string }[] = [
  { key: "views", label: "Most views", value: (r) => r.item.views, show: (r) => String(r.item.views), unit: "views" },
  { key: "viewsPerDay", label: "Views per day", value: (r) => r.viewsPerDay, show: (r) => r.viewsPerDay.toFixed(1), unit: "views / day" },
  { key: "messages", label: "Most messages", value: (r) => r.item.messages, show: (r) => String(r.item.messages), unit: "messages" },
  { key: "daysUp", label: "Longest up", value: (r) => r.daysUp, show: (r) => String(Math.round(r.daysUp)), unit: "days up" },
];
const statusLabel = { active: "For sale", free: "Free", sold: "Sold" } as const;

// Design v1 "Each listing": one row per listing (rounded photo, title, status and price) with the sorted number big
// on the right and a thin bar under it, instead of a wide table. A Sort menu picks the number. Rows open the
// listing in the v1 seller view. Works on phones without scrolling sideways.
export function V1ListingRows({ rows }: { rows: ListingStats[] }) {
  const [sort, setSort] = useState<SortKey>("views");
  const s = sorts.find((x) => x.key === sort)!;
  const sorted = [...rows].sort((a, b) => s.value(b) - s.value(a));
  const max = Math.max(1, ...rows.map(s.value));

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 id="v1-each-h" className="text-[18px] font-bold">
          Each listing
        </h2>
        <V1Select label="Sort: Most views" value={sort} onChange={(v) => setSort(v as SortKey)} options={sorts.map((x) => ({ value: x.key, label: `Sort: ${x.label}` }))} />
      </div>
      <ul className="mt-3">
        {sorted.map((r) => {
          const { item } = r;
          return (
            <li key={item.id} className="border-t border-[#f0f0f0] first:border-t-0">
              <Link href={`/design/v1/sell/${item.id}`} className="flex items-center gap-3 rounded-xl py-3 outline-none transition-colors hover:bg-[#fafafa] focus-visible:ring-2 focus-visible:ring-[#6D28D9] sm:gap-4">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3f3f3]">
                  <SellerPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="56px" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{item.title}</span>
                  <span className="mt-0.5 flex items-center gap-2 whitespace-nowrap text-[13px] text-[#707070]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full" style={{ backgroundColor: v1StatusColor[item.status] }} aria-hidden="true" />
                      {statusLabel[item.status]}
                    </span>
                    {item.status === "free" ? null : (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          ${r.priceNow}
                          {r.dropPct > 0 ? <span className="hidden text-[#a3a3a3] sm:inline"> (from ${item.startPrice})</span> : null}
                        </span>
                      </>
                    )}
                  </span>
                </span>
                <span className="w-20 shrink-0 text-right sm:w-32">
                  <span className="block text-[20px] font-bold leading-tight tabular-nums">{s.show(r)}</span>
                  <span className="block text-[12px] text-[#707070]">{s.unit}</span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[#f0f0f0]" aria-hidden="true">
                    <span className="ml-auto block h-full rounded-full bg-[#1b6b43]" style={{ width: `${(s.value(r) / max) * 100}%` }} />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
