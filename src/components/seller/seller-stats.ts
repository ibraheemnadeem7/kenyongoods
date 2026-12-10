import { DAY, currentPrice, type SellerListing, type Status } from "./seller-data";
import type { Category } from "@/lib/market/listings";

// Numbers for the seller boxes on /sell and the full /sell/dashboard page.
// DISPLAY ONLY: worked out from the session's sample listings. Once Supabase exists these come from the
// database (listings + the event log), and prices stay database-only (CLAUDE.md rule 1).

export type ListingStats = {
  item: SellerListing;
  daysUp: number; // days since listed (until sold or turned free)
  viewsPerDay: number;
  priceNow: number; // today's price, the sale price, or 0 when free
  dropPct: number; // how far below the start price (0 to 1)
};

export type SellerStats = {
  counts: Record<Status, number>;
  views: number;
  messages: number; // on listings still for sale
  earned: number;
  forSaleValue: number; // what everything for sale is worth at today's prices
  sellRate: number | null; // sold / (sold + free); null until something has finished
  keptOfAsking: number | null; // sale prices / start prices, for sold items
  avgDaysToSell: number | null;
  rows: ListingStats[];
  byCategory: { category: Category; listings: number; views: number; earned: number }[];
};

const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);

export function sellerStats(listings: SellerListing[], now: number): SellerStats {
  const counts: Record<Status, number> = { active: 0, free: 0, sold: 0 };
  for (const l of listings) counts[l.status]++;

  const rows = listings.map((item): ListingStats => {
    const end = item.status === "active" ? now : (item.changedAt ?? now);
    const daysUp = Math.max(0, (end - item.listedAt) / DAY);
    const priceNow = item.status === "active" ? currentPrice(item, now) : item.status === "sold" ? (item.soldFor ?? 0) : 0;
    return {
      item,
      daysUp,
      viewsPerDay: item.views / Math.max(1, daysUp),
      priceNow,
      dropPct: item.startPrice > 0 ? Math.max(0, 1 - priceNow / item.startPrice) : 0,
    };
  });

  const sold = rows.filter((r) => r.item.status === "sold");
  const finished = counts.sold + counts.free;

  const cats = new Map<Category, { listings: number; views: number; earned: number }>();
  for (const l of listings) {
    const c = cats.get(l.category) ?? { listings: 0, views: 0, earned: 0 };
    c.listings++;
    c.views += l.views;
    c.earned += l.soldFor ?? 0;
    cats.set(l.category, c);
  }

  return {
    counts,
    views: sum(listings.map((l) => l.views)),
    messages: sum(listings.filter((l) => l.status === "active").map((l) => l.messages)),
    earned: sum(listings.map((l) => l.soldFor ?? 0)),
    forSaleValue: sum(rows.filter((r) => r.item.status === "active").map((r) => r.priceNow)),
    sellRate: finished ? counts.sold / finished : null,
    keptOfAsking: sold.length ? sum(sold.map((r) => r.priceNow)) / sum(sold.map((r) => r.item.startPrice)) : null,
    avgDaysToSell: sold.length ? sum(sold.map((r) => r.daysUp)) / sold.length : null,
    rows,
    byCategory: [...cats.entries()].map(([category, c]) => ({ category, ...c })).sort((a, b) => b.views - a.views),
  };
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;
export const days = (d: number) => {
  const n = Math.max(1, Math.round(d));
  return `${n} day${n === 1 ? "" : "s"}`;
};
