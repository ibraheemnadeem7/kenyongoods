"use client";

import { ArrowDown } from "lucide-react";
import { useState } from "react";

import type { ListingStats } from "@/components/seller/seller-stats";
import { coverOf } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";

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
const statusTone = { active: "border-zinc-200 bg-white text-zinc-700", free: "border-green-200 bg-green-50 text-green-700", sold: "border-zinc-200 bg-zinc-100 text-zinc-500" } as const;

// Every listing with its numbers, in the v10 look (after shadcn's data table): bordered, a grey header row,
// sortable by the number columns (Views first); views get a small purple bar.
export function V10ListingStatsTable({ rows }: { rows: ListingStats[] }) {
  const [sort, setSort] = useState<SortKey>("views");
  const sorted = [...rows].sort((a, b) => valueOf[sort](b) - valueOf[sort](a));
  const maxViews = Math.max(1, ...rows.map((r) => r.item.views));
  const th = "h-10 px-3 text-left text-[13px] font-medium text-zinc-500";

  return (
    <div className="relative overflow-x-auto rounded-lg border border-zinc-200">
      <table className="w-full min-w-[720px] border-collapse">
        <thead className="bg-zinc-50">
          <tr className="border-b border-zinc-200">
            <th scope="col" className={th}>
              Item
            </th>
            <th scope="col" className={th}>
              Status
            </th>
            {cols.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort === c.key ? "descending" : "none"} className={th}>
                <button
                  type="button"
                  onClick={() => setSort(c.key)}
                  className={`-ml-1.5 inline-flex h-7 items-center gap-1 rounded-md px-1.5 outline-none hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-[3px] focus-visible:ring-zinc-400/50 ${sort === c.key ? "text-zinc-900" : ""}`}
                >
                  {c.label}
                  {sort === c.key ? <ArrowDown className="size-3.5" aria-hidden="true" /> : null}
                </button>
              </th>
            ))}
            <th scope="col" className={`${th} text-right`}>
              Price
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {sorted.map((r) => {
            const { item } = r;
            return (
              <tr key={item.id} className="text-sm hover:bg-zinc-50/60">
                <th scope="row" className="px-3 py-2 text-left font-normal">
                  <span className="flex items-center gap-3">
                    <span className="relative size-9 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100">
                      <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="36px" />
                    </span>
                    <span className="max-w-[220px] truncate font-medium text-zinc-900">{item.title}</span>
                  </span>
                </th>
                <td className="px-3">
                  <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${statusTone[item.status]}`}>{statusLabel[item.status]}</span>
                </td>
                <td className="px-3 tabular-nums text-zinc-700">{Math.round(r.daysUp)}</td>
                <td className="px-3">
                  <span className="flex items-center gap-2" title={`${item.views} views`}>
                    <span aria-hidden="true" className="h-1.5 w-14 overflow-hidden rounded-full bg-zinc-100">
                      <span className="block h-full rounded-full bg-(--w-brand)" style={{ width: `${(item.views / maxViews) * 100}%` }} />
                    </span>
                    <span className="tabular-nums text-zinc-700">{item.views}</span>
                  </span>
                </td>
                <td className="px-3 tabular-nums text-zinc-700">{r.viewsPerDay.toFixed(1)}</td>
                <td className="px-3 tabular-nums text-zinc-700">{item.messages}</td>
                <td className="px-3 py-2 text-right">
                  <span className={`block font-medium tabular-nums ${item.status === "free" ? "text-(--w-free)" : "text-zinc-900"}`}>{item.status === "free" ? "Free" : `$${r.priceNow}`}</span>
                  <span className="block text-[12px] tabular-nums text-zinc-500">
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
