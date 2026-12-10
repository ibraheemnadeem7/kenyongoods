import { priceAt, type Curve } from "@/lib/market/price-schedule";

// DISPLAY ONLY: one price per night from listing day to end date (docs/mvp.md 4.2), whole dollars.
// endAction "free": the step that reaches the floor (or $0) turns the item free; on the end date it turns free regardless. 0 = free.
// endAction "remove": the price stops at the floor (at least $1) and stays there until the listing comes down.
export function dailyPrices(curve: Curve, start: number, floor: number, days: number, endAction: "free" | "remove" = "free"): number[] {
  const schedule = { curve, startPrice: start, floor, listedAt: 0, endsAt: 1 };
  if (endAction === "remove") {
    const lowest = Math.max(1, floor);
    return Array.from({ length: days + 1 }, (_, d) => Math.max(lowest, Math.round(priceAt(schedule, Math.min(d, days - 1) / days))));
  }
  const out: number[] = [];
  let free = false;
  for (let d = 0; d <= days; d++) {
    if (!free && d < days) {
      const p = Math.max(floor, Math.round(priceAt(schedule, d / days)));
      if (d === 0 || p > floor) {
        out.push(p);
        continue;
      }
    }
    free = true;
    out.push(0);
  }
  return out;
}
