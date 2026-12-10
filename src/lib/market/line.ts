import type { Thread } from "@/components/market/thread-types";
import type { MarketListing } from "@/components/seller/seller-data";

// Place in line (docs/decisions.md 2026-12-09). Everyone who messages about a Buy now or Free listing gets a number
// in the order of their first message. The live app gets the numbers from the database (line_positions() in
// 0007_line.sql); the sample data works them out here the same way.

// The line only matters while the item can still go to someone, and never for auctions (bids decide).
export const lineOpen = (l: MarketListing | undefined) => !!l && l.format !== "auction" && (l.status === "active" || l.status === "free");

// When the buyer in this conversation first wrote (automatic notes don't count).
export function firstAsk(t: Thread): number | null {
  const buyer = t.role === "selling" ? "them" : "me";
  return t.messages.find((m) => m.from === buyer && !m.auto)?.at ?? null;
}

// Number every selling conversation per listing. Buying ones keep the place they already have (sample data sets it).
export function withSellerLine(threads: Thread[]): Thread[] {
  const byListing = new Map<string, { id: string; at: number }[]>();
  for (const t of threads) {
    const at = t.role === "selling" ? firstAsk(t) : null;
    if (at === null) continue;
    const list = byListing.get(t.listingId) ?? [];
    list.push({ id: t.id, at });
    byListing.set(t.listingId, list);
  }
  const place = new Map<string, { place: number; size: number }>();
  for (const list of byListing.values()) {
    list.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
    list.forEach((x, i) => place.set(x.id, { place: i + 1, size: list.length }));
  }
  return threads.map((t) => {
    const p = place.get(t.id);
    return p ? { ...t, place: p.place, lineSize: p.size } : t;
  });
}

// "1st", "2nd", "3rd", "4th", ... for sentences; the tags use "#1".
export function ordinal(n: number) {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${s}`;
}
