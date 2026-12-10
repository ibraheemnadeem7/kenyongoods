import { categoryNames } from "@/lib/market/filters";
import type { SellerStats } from "../../seller/seller-stats";

// Design v1 categories: one row each, most viewed first, with a green bar for its share of your views and the
// listings and earnings beside the name.
export function V1CategoryBars({ rows }: { rows: SellerStats["byCategory"] }) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.category}>
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="font-semibold">{categoryNames[r.category]}</span>
            <span className="tabular-nums text-[#707070]">
              {r.listings} listing{r.listings === 1 ? "" : "s"}
              {r.earned ? <span className="font-semibold text-[#111111]"> · ${r.earned} earned</span> : null}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f0f0f0]" aria-hidden="true">
              <div className="h-full rounded-full bg-[#1b6b43]" style={{ width: `${(r.views / max) * 100}%` }} />
            </div>
            <span className="w-16 shrink-0 text-right text-[13px] tabular-nums text-[#707070]">
              {r.views} view{r.views === 1 ? "" : "s"}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
