"use client";

import { ArrowDown } from "lucide-react";
import { useState } from "react";

import type { ListingStats } from "@/components/seller/seller-stats";
import { coverOf } from "@/components/seller/seller-data";

import { ListingPhoto } from "./listing-photo";

type SortKey = "views" | "viewsPerDay" | "messages" | "daysUp";
const valueOf: Record<SortKey, (r: ListingStats) => number> = {
  views: (r) => r.item.views,
  viewsPerDay: (r) => r.viewsPerDay,
  messages: (r) => r.item.messages,
  daysUp: (r) => r.daysUp,
};
const cols: { key: SortKey; label: string }[] = [
  { key: "daysUp", label: "Days up" },
  { key: "views", label: "Views" },
  { key: "viewsPerDay", label: "Views / day" },
  { key: "messages", label: "Messages" },
];
const statusLabel = { active: "For sale", free: "Free", sold: "Sold" } as const;

// Every listing with its numbers (docs/feature-inventory.md 4.7), sortable by the number columns (Views first).
// Hairline rows, no outer border; views get a small black bar.
export function ListingStatsTable({ rows }: { rows: ListingStats[] }) {
  const [sort, setSort] = useState<SortKey>("views");
  const sorted = [...rows].sort((a, b) => valueOf[sort](b) - valueOf[sort](a));
  const maxViews = Math.max(1, ...rows.map((r) => r.item.views));
  const th = "h-12 px-3 text-left text-[14px] font-medium text-km-text-3";

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr className="border-b border-km-line">
            <th scope="col" className={`${th} pl-0`}>
              Item
            </th>
            <th scope="col" className={th}>
              Status
            </th>
            {cols.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort === c.key ? "descending" : "none"} className={th}>
                <button type="button" onClick={() => setSort(c.key)} className={`inline-flex h-9 items-center gap-1 rounded-full outline-none hover:text-km-ink focus-visible:outline-2 focus-visible:outline-km-ink ${sort === c.key ? "text-km-ink" : ""}`}>
                  {sort === c.key ? <ArrowDown className="size-3.5" aria-hidden="true" /> : null}
                  {c.label}
                </button>
              </th>
            ))}
            <th scope="col" className={`${th} text-right`}>
              Price
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-km-line">
          {sorted.map((r) => {
            const { item } = r;
            return (
              <tr key={item.id} className="text-[16px]">
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  <span className="flex items-center gap-3">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-km-input bg-km-fill">
                      <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="40px" />
                    </span>
                    <span className="max-w-[220px] truncate">{item.title}</span>
                  </span>
                </th>
                <td className="px-3 text-km-text-2">{statusLabel[item.status]}</td>
                <td className="px-3 tabular-nums">{Math.round(r.daysUp)}</td>
                <td className="px-3">
                  <span className="flex items-center gap-2" title={`${item.views} views`}>
                    <span aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-km-fill">
                      <span className="block h-full rounded-full bg-km-ink" style={{ width: `${(item.views / maxViews) * 100}%` }} />
                    </span>
                    <span className="tabular-nums">{item.views}</span>
                  </span>
                </td>
                <td className="px-3 tabular-nums">{r.viewsPerDay.toFixed(1)}</td>
                <td className="px-3 tabular-nums">{item.messages}</td>
                <td className="pl-3 text-right">
                  <span className={`block font-medium tabular-nums ${item.status === "free" ? "text-km-green" : ""}`}>{item.status === "free" ? "Free" : `$${r.priceNow}`}</span>
                  <span className="block text-[14px] tabular-nums text-km-text-3">
                    {r.dropPct > 0 && item.status !== "free" ? `${Math.round(r.dropPct * 100)}% below $${item.startPrice}` : `started $${item.startPrice}`}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
