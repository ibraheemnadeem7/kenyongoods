import { nextStep, timeUntil, timeUntilLong } from "@/lib/market/price-schedule";
import { DAY, lowestOf, scheduleOf, type MarketListing } from "@/components/seller/seller-data";

// DISPLAY ONLY (CLAUDE.md rule 1). What a buyer sees about a listing's next change, as one short badge and one
// sentence for screen readers and detail pages (docs/feature-inventory.md section 2, "What happens next").
//   drop:       "↓ $33 tonight" / "↓ $33 in 2d"      "Drops to $33 in 16 hours"
//   free:       "Free tonight" / "Free in 3d"        "Free in 3 days"
//   comes-down: "Comes down in 9d"                   "Taken down in 9 days if it hasn't sold"
//   auction:    "Auction · ends 2d"                  "Bidding ends in 2 days"
export type NextChange = { kind: "drop" | "free" | "comes-down" | "auction"; short: string; long: string; at: number };

const when = (at: number, now: number) => (at - now < DAY ? "tonight" : `in ${timeUntil(at, now)}`);

export function nextChange(item: MarketListing, price: number, now: number): NextChange | null {
  if (item.status !== "active") return null;
  if (item.format === "auction") {
    return { kind: "auction", at: item.endsAt, short: `Auction · ends ${timeUntil(item.endsAt, now)}`, long: `Bidding ends in ${timeUntilLong(item.endsAt, now)}` };
  }
  const remove = item.afterEnd === "remove";
  const lowest = lowestOf(item);
  // For "Take it down", the floor is the lowest price rather than the point where it goes free.
  const step = nextStep({ ...scheduleOf(item), floor: remove ? lowest - 1 : item.floor }, price, now);
  if (step?.kind === "drop" && (!remove || step.price >= lowest)) {
    return { kind: "drop", at: step.at, short: `↓ $${step.price} ${when(step.at, now)}`, long: `Drops to $${step.price} in ${timeUntilLong(step.at, now)}` };
  }
  if (!remove && step?.kind === "free") {
    return { kind: "free", at: step.at, short: `Free ${when(step.at, now)}`, long: `Free in ${timeUntilLong(step.at, now)}` };
  }
  if (remove) {
    return { kind: "comes-down", at: item.endsAt, short: `Comes down in ${timeUntil(item.endsAt, now)}`, long: `Taken down in ${timeUntilLong(item.endsAt, now)} if it hasn't sold` };
  }
  return null;
}
