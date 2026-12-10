import type { Summary } from "@/components/profile/people";

// "4.8 ★ (12)" with a black star, or "New" when nobody has rated them yet (docs/theme-spec-v8.md 5.17).
export function RatingLine({ summary, label }: { summary: Summary; label: string }) {
  if (!summary.count || summary.avg === null) return <span>New</span>;
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className="text-km-ink">{summary.avg.toFixed(1)}</span>
      <span aria-hidden="true" className="text-km-ink">
        {" "}
        ★
      </span>{" "}
      ({summary.count})<span className="sr-only"> {summary.count === 1 ? "review" : "reviews"}, {label}</span>
    </span>
  );
}
