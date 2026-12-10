import type { Summary } from "@/components/profile/people";

// "4.8 ★ (12)" with an amber star, or "New" when nobody has rated them yet.
export function V10RatingLine({ summary, label }: { summary: Summary; label: string }) {
  if (!summary.count || summary.avg === null) return <span>New</span>;
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className="font-medium text-zinc-900">{summary.avg.toFixed(1)}</span>
      <span aria-hidden="true" className="text-amber-400">
        {" "}
        ★
      </span>{" "}
      ({summary.count})<span className="sr-only"> {summary.count === 1 ? "review" : "reviews"}, {label}</span>
    </span>
  );
}
