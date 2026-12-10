import { dailyPrices } from "@/components/seller/new/curve-series";
import { floorOf, lowestOf, startOf, type Draft } from "@/components/seller/new/draft";

const DAY = 86_400_000;
const dateOf = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

type Row = { when: string; what: string; free?: boolean };

// "Your plan" at the bottom of the Price step, as a small bordered table; free rows in green. Firm: today, every
// night, the end. Decay: the price on a few nights, then the end. Auction: opens, closes, if nobody bids.
// DISPLAY ONLY: the database sets real prices (CLAUDE.md rule 1).
export function V10PlanPreview({ d, today }: { d: Draft; today: number }) {
  const start = Math.max(1, startOf(d));
  const remove = d.endAction === "remove";
  const endDate = dateOf(today + d.days * DAY);
  let rows: Row[];

  if (d.format === "auction") {
    rows = [
      { when: "Today", what: `Bidding opens at $${start}` },
      { when: endDate, what: "Bidding closes. The highest bid wins." },
      { when: "If nobody bids", what: remove ? "It comes down" : "It turns free", free: !remove },
    ];
  } else if (d.curve === "fixed") {
    rows = [
      { when: "Today", what: `$${start}` },
      { when: "Every night", what: `Stays at $${start}` },
      { when: endDate, what: remove ? "Comes down if unsold" : "Turns free if unsold", free: !remove },
    ];
  } else {
    const prices = dailyPrices(d.curve, start, floorOf(d), d.days, d.endAction);
    const nights = [...new Set([0, Math.round(d.days / 3), Math.round((2 * d.days) / 3), d.days - 1])].filter((n) => n >= 0 && n < d.days).sort((a, b) => a - b);
    rows = nights.map((n) => {
      const p = prices[n];
      return { when: n === 0 ? "Today" : dateOf(today + n * DAY), what: p === 0 ? "Free" : `$${p}`, free: p === 0 };
    });
    const firstFree = rows.findIndex((r) => r.free);
    if (firstFree >= 0) rows = rows.slice(0, firstFree + 1);
    else rows.push({ when: endDate, what: remove ? `Comes down if unsold (lowest $${lowestOf(d)})` : "Turns free if unsold", free: !remove });
  }

  return (
    <section aria-labelledby="v10-plan-h">
      <h3 id="v10-plan-h" className="text-sm font-medium text-zinc-900">
        Your plan
      </h3>
      <ol className="mt-2 divide-y divide-zinc-200 rounded-lg border border-zinc-200">
        {rows.map((r, i) => (
          <li key={`${r.when}-${i}`} className="flex items-center gap-4 px-3.5 py-2.5 text-sm">
            <span className="flex-1 text-zinc-500">{r.when}</span>
            <span className={`text-right font-medium tabular-nums ${r.free ? "text-(--w-free)" : "text-zinc-900"}`}>{r.what}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
