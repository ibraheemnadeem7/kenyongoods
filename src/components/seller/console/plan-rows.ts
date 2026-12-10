import { priceAt } from "@/lib/market/price-schedule";
import { UNDO_WINDOW, currentPrice, lowestOf, scheduleOf, spanLong, spanShort, topBid, type SellerListing } from "../seller-data";

// Words for the seller console: what happens next to a listing (one short line for the table) and its plan
// as a few dated rows (for the side panel). DISPLAY ONLY, like the price chips: the database decides real
// prices (CLAUDE.md rule 1).

const DAY = 86_400_000;
const NIGHTLY_HOUR = 3;

function nextRun(after: number): number {
  const d = new Date(after);
  d.setHours(NIGHTLY_HOUR, 0, 0, 0);
  if (d.getTime() <= after) d.setDate(d.getDate() + 1);
  return d.getTime();
}

// "Wed" within the next 6 days, else "Oct 31".
export function dayLabel(at: number, now: number): string {
  const opts: Intl.DateTimeFormatOptions = at - now < 6 * DAY ? { weekday: "short" } : { month: "short", day: "numeric" };
  return new Date(at).toLocaleDateString("en-US", opts);
}
const fullDay = (at: number) => new Date(at).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

// The price on each nightly run from now to the end date (Buy now with Decay). Stops at the run that turns it free.
function nightly(l: SellerListing, now: number): { at: number; price: number; free: boolean }[] {
  const s = scheduleOf(l);
  const lowest = lowestOf(l);
  const out: { at: number; price: number; free: boolean }[] = [];
  let last = currentPrice(l, now);
  for (let run = nextRun(now); run < l.endsAt && out.length < 120; run = nextRun(run)) {
    const p = Math.max(lowest, Math.round(priceAt(s, (run - l.listedAt) / (l.endsAt - l.listedAt))));
    if (p >= last) continue;
    const free = l.afterEnd === "free" && p <= l.floor;
    out.push({ at: run, price: free ? 0 : p, free });
    if (free) break;
    last = p;
  }
  return out;
}

export type Next = { text: string; drop: boolean };

// One line for the table's Next column.
export function nextOf(l: SellerListing, now: number): Next {
  if (l.status === "sold") return { text: l.changedAt ? `Sold ${spanShort(now - l.changedAt)} ago` : "Sold", drop: false };
  if (l.status === "free") {
    const left = l.changedAt ? l.changedAt + UNDO_WINDOW - now : 0;
    return { text: left > 0 ? `Undo free, ${spanShort(left)} left` : "Free", drop: false };
  }
  if (l.format === "auction") return { text: `Ends ${dayLabel(l.endsAt, now)}`, drop: false };
  const end = l.afterEnd === "remove" ? `Comes down ${dayLabel(l.endsAt, now)}` : `Free ${dayLabel(l.endsAt, now)}`;
  if (l.curve === "fixed") return { text: end, drop: false };
  const first = nightly(l, now)[0];
  if (!first) return { text: end, drop: false };
  const when = first.at - now < DAY ? "tonight" : dayLabel(first.at, now);
  return first.free ? { text: `Free ${when}`, drop: true } : { text: `$${first.price} ${when}`, drop: true };
}

export type PlanRow = { when: string; what: string; accent?: boolean };

// A few dated rows for the side panel.
export function planOf(l: SellerListing, now: number): PlanRow[] {
  const price = currentPrice(l, now);
  if (l.status === "sold") {
    return [
      { when: "Sold for", what: `$${l.soldFor ?? price}` },
      { when: "Buyer", what: l.soldToName ?? "Not recorded" },
      { when: "When", what: l.changedAt ? `${spanLong(now - l.changedAt)} ago` : "Earlier" },
    ];
  }
  if (l.status === "free") {
    const left = l.changedAt ? l.changedAt + UNDO_WINDOW - now : 0;
    return [
      { when: "Turned free", what: l.changedAt ? `${spanLong(now - l.changedAt)} ago` : "Earlier", accent: true },
      { when: "Undo free", what: left > 0 ? `${spanLong(left)} left` : "No longer possible" },
    ];
  }
  const endWhat = l.afterEnd === "remove" ? "Comes down if unsold" : "Free if unsold";
  if (l.format === "auction") {
    const top = topBid(l);
    return [
      { when: top ? "Top bid" : "Starting bid", what: `$${price}` },
      { when: "Bids", what: String(l.bids.length) },
      { when: fullDay(l.endsAt), what: top ? "Highest bid wins" : l.afterEnd === "remove" ? "Comes down if no bids" : "Free if no bids", accent: !top && l.afterEnd === "free" },
    ];
  }
  if (l.curve === "fixed") {
    return [
      { when: "Now", what: `$${price}` },
      { when: "Every night", what: `Stays at $${price}` },
      { when: fullDay(l.endsAt), what: endWhat, accent: l.afterEnd === "free" },
    ];
  }
  // The last nightly run on the end date itself reads as a repeat of the end row, so it's left out.
  const all = nightly(l, now);
  const runs = all.filter((r, i) => r.free || i < all.length - 1 || l.endsAt - r.at >= DAY);
  const picks = [...new Set([0, Math.floor(runs.length / 2), runs.length - 1])].filter((i) => i >= 0 && i < runs.length);
  const rows: PlanRow[] = [{ when: "Now", what: `$${price}` }];
  for (const i of picks) {
    const r = runs[i];
    rows.push({ when: r.at - now < DAY ? "Tonight" : fullDay(r.at), what: r.free ? "Free" : `$${r.price}`, accent: r.free });
  }
  if (!runs.some((r) => r.free)) rows.push({ when: fullDay(l.endsAt), what: endWhat, accent: l.afterEnd === "free" });
  return rows;
}
