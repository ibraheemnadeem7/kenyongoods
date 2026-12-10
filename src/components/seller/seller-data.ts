import type { Category } from "@/lib/market/listings";
import { priceAt, type Curve, type Schedule } from "@/lib/market/price-schedule";

// One listing, as both sides of the app see it. SAMPLE DATA ONLY until the listings table exists (Build Plan
// phase 3): the shared store (src/components/market/market-store.tsx) keeps these in the browser. Prices here are
// display-only estimates (CLAUDE.md rule 1); the nightly job in the database will own them.

export type Status = "active" | "free" | "sold";
export type Format = "buy" | "auction"; // Buy now (price drops every night) or Auction (highest bid wins, no drops)

export const ME = "me"; // the signed-in person, as seller or buyer

export type Bid = { amount: number; by: string; name: string; at: number }; // `by` is ME or the bidder's person id; `name` is what buyers see

export type SellerListing = {
  id: string;
  sellerId: string; // ME for your own listings, otherwise the seller's person id
  sellerName: string;
  title: string;
  category: Category;
  condition: string;
  where: string; // dorm, or course code for books
  description: string;
  photos: string[]; // "unsplash:<id>" for sample photos, otherwise a JPEG data URL; the first is the cover
  format: Format;
  startPrice: number; // Buy now: starting price. Auction: starting bid.
  floor: number; // Buy now only
  curve: Curve; // Buy now only
  afterEnd: "free" | "remove"; // at the end date with no sale: move to Free, or take the listing down
  listedAt: number; // ms
  endsAt: number; // ms
  status: Status;
  views: number;
  messages: number; // messages from buyers; filled in by the store from the threads
  bids: Bid[]; // Auction only, oldest first
  soldFor?: number;
  soldTo?: string; // the buyer's person id; ME when you bought it
  soldToName?: string; // the buyer's name, as shown
  changedAt?: number; // when it was sold or turned free
  price?: number; // the database's current price (Supabase only); when set, it beats the display estimate below
};

export type MarketListing = SellerListing;

const DAY = 86_400_000;
const HOUR = 3_600_000;

export const scheduleOf = (l: SellerListing): Schedule => ({
  curve: l.curve,
  startPrice: l.startPrice,
  floor: l.floor,
  listedAt: l.listedAt,
  endsAt: l.endsAt,
});

export const topBid = (l: SellerListing): Bid | null => (l.bids.length ? l.bids.reduce((a, b) => (b.amount > a.amount ? b : a)) : null);
// The lowest bid that can be placed next: the starting bid, or $1 over the top bid.
export const minNextBid = (l: SellerListing) => {
  const top = topBid(l);
  return top ? top.amount + 1 : l.startPrice;
};

// Today's price for display. Buy now: the curve at the last nightly run, whole dollars, never below the floor.
// Auction: the top bid, or the starting bid while there are none. Sold: the sale price. Free: 0.
export function currentPrice(l: SellerListing, now: number): number {
  if (l.status === "sold") return l.soldFor ?? 0;
  if (l.status !== "active") return 0;
  if (l.format === "auction") return topBid(l)?.amount ?? l.price ?? l.startPrice; // signed out, bids are hidden: use the database price
  if (l.price !== undefined) return l.price;
  const t = (now - l.listedAt) / (l.endsAt - l.listedAt);
  return Math.max(lowestOf(l), Math.round(priceAt(scheduleOf(l), t)));
}

// "Take it down" listings never go below $1.
export const lowestOf = (l: SellerListing) => (l.afterEnd === "remove" ? Math.max(1, l.floor) : l.floor);

// The cover photo, split the way SellerPhoto wants it: a sample Unsplash id, or a data URL.
export function coverOf(l: { photos: string[] }): { photo: string | null; photoUrl?: string } {
  const first = l.photos[0];
  if (!first) return { photo: null };
  return first.startsWith("unsplash:") ? { photo: first.slice(9) } : { photo: null, photoUrl: first };
}

// A full-size URL for any stored photo (for <img> tags in the gallery and the edit form).
export const photoSrc = (p: string, width = 1200) =>
  p.startsWith("unsplash:") ? `https://images.unsplash.com/${p.slice(9)}?w=${width}&q=75&fit=crop&ar=4:3&auto=format` : p;

// "9 days", "5 hours", "40 minutes"
export function spanLong(ms: number): string {
  const mins = Math.max(1, Math.round(Math.abs(ms) / 60_000));
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"}`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

// "9h", "3d", "40m"
export function spanShort(ms: number): string {
  const mins = Math.max(1, Math.round(Math.abs(ms) / 60_000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export const UNDO_WINDOW = DAY; // docs/mvp.md 4.2: turning free can be undone for 24 hours
export { DAY, HOUR };
