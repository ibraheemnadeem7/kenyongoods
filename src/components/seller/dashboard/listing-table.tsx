"use client";

import { ArrowDown } from "lucide-react";
import { useState } from "react";

import { coverOf } from "../seller-data";
import { SellerPhoto } from "../seller-photo";
import type { ListingStats } from "../seller-stats";
import { statusColor, statusLabel } from "./status-colors";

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

// Every listing with its numbers, sortable by the numeric columns (most views first by default).
export function ListingTable({ rows }: { rows: ListingStats[] }) {
  const [sort, setSort] = useState<SortKey>("views");
  const sorted = [...rows].sort((a, b) => valueOf[sort](b) - valueOf[sort](a));
  const maxViews = Math.max(1, ...rows.map((r) => r.item.views));

  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[760px] text-left text-[14px]">
        <thead>
          <tr className="text-[13px] text-[#5c566b]">
            <th scope="col" className="pb-2 font-medium">Item</th>
            <th scope="col" className="pb-2 font-medium">Status</th>
            {cols.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort === c.key ? "descending" : "none"} className="pb-2 text-right font-medium">
                <button
                  type="button"
                  onClick={() => setSort(c.key)}
                  className={`inline-flex items-center gap-1 rounded outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum ${sort === c.key ? "text-ink" : ""}`}
                >
                  <ArrowDown className={`size-3.5 ${sort === c.key ? "" : "opacity-0"}`} aria-hidden="true" />
                  {c.label}
                </button>
              </th>
            ))}
            <th scope="col" className="pb-2 text-right font-medium">Price</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const { item } = r;
            return (
              <tr key={item.id} className="border-t border-black/[0.06]">
                <th scope="row" className="py-3 pr-4 font-normal">
                  <span className="flex items-center gap-3">
                    <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-[#efece8]">
                      <SellerPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="56px" />
                    </span>
                    <span className="max-w-[220px] truncate font-medium text-ink">{item.title}</span>
                  </span>
                </th>
                <td className="py-3 pr-4">
                  <span className="inline-flex items-center gap-2 text-ink">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: statusColor[item.status] }} aria-hidden="true" />
                    {statusLabel[item.status]}
                  </span>
                </td>
                <td className="py-3 text-right tabular-nums text-ink">{Math.round(r.daysUp)}</td>
                <td className="py-3 text-right">
                  <span className="inline-flex items-center justify-end gap-2" title={`${item.views} views`}>
                    <span className="hidden h-2 w-20 overflow-hidden rounded-[4px] bg-[#f3f1ee] sm:block" aria-hidden="true">
                      <span className="block h-full rounded-[4px] bg-plum" style={{ width: `${(item.views / maxViews) * 100}%` }} />
                    </span>
                    <span className="w-8 tabular-nums text-ink">{item.views}</span>
                  </span>
                </td>
                <td className="py-3 text-right tabular-nums text-ink">{r.viewsPerDay.toFixed(1)}</td>
                <td className="py-3 text-right tabular-nums text-ink">{item.messages}</td>
                <td className="py-3 pl-4 text-right tabular-nums">
                  {item.status === "free" ? (
                    <span className="font-semibold text-plum">Free</span>
                  ) : (
                    <span className="font-semibold text-ink">${r.priceNow}</span>
                  )}
                  {r.dropPct > 0 && item.status !== "free" ? (
                    <span className="block text-[12px] text-[#5c566b]">
                      {Math.round(r.dropPct * 100)}% below ${item.startPrice}
                    </span>
                  ) : (
                    <span className="block text-[12px] text-[#5c566b]">started ${item.startPrice}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
