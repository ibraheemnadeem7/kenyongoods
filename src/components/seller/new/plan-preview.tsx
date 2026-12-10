import { dailyPrices } from "./curve-series";
import { floorOf, lowestOf, startOf, type Draft } from "./draft";

const DAY = 86_400_000;
const dateOf = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

type Row = { when: string; what: string; free?: boolean };

// The bottom of the Price step: the plan as a short dated schedule. Firm: the price, that it stays put, and
// what happens at the end. Decay: the price on a few nights between today and the last day, then the end. An auction lists when bidding opens and
// closes, and what happens next. Updates as you change anything.
export function PlanPreview({ d, today }: { d: Draft; today: number }) {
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
    // Stop listing once it has turned free.
    const firstFree = rows.findIndex((r) => r.free);
    if (firstFree >= 0) rows = rows.slice(0, firstFree + 1);
    else rows.push({ when: endDate, what: remove ? `Comes down if unsold (lowest $${lowestOf(d)})` : "Turns free if unsold", free: !remove });
  }

  return (
    <section aria-labelledby="plan-h" className="rounded-2xl bg-[#f7f6f4] p-5 sm:p-6">
      <h3 id="plan-h" className="text-[15px] font-semibold text-ink">
        Your plan
      </h3>
      <ol className="mt-3">
        {rows.map((r, i) => (
          <li key={`${r.when}-${i}`} className="flex items-baseline justify-between gap-4 border-t border-black/[0.07] py-2.5 first:border-t-0">
            <span className="text-[14px] text-[#5c566b]">{r.when}</span>
            <span className={`text-right text-[15px] font-semibold tabular-nums ${r.free ? "text-plum" : "text-ink"}`}>{r.what}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
