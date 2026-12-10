import { Star } from "lucide-react";

import type { Summary } from "./people";

// "★ 4.8 (12)" for a seller or buyer rating, or "New" when nobody has rated them yet.
export function RatingInline({ summary, label = "rating", className = "" }: { summary: Summary; label?: string; className?: string }) {
  if (!summary.count || summary.avg === null) {
    return <span className={`text-[#5c566b] ${className}`}>New{label === "rating" ? "" : ` ${label}`}</span>;
  }
  return (
    <span className={`inline-flex items-center gap-1 tabular-nums ${className}`}>
      <Star className="size-[0.95em] fill-[#e8a317] text-[#e8a317]" strokeWidth={1.5} aria-hidden="true" />
      <span className="font-semibold text-ink">{summary.avg.toFixed(1)}</span>
      <span className="text-[#5c566b]">
        ({summary.count}
        <span className="sr-only"> {summary.count === 1 ? "review" : "reviews"}</span>)
      </span>
      <span className="sr-only">, {label}</span>
    </span>
  );
}
