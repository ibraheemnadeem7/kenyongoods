import type { Category } from "@/lib/market/listings";
import { classYearsNow, dorms as kenyonDorms } from "@/lib/kenyon/options";
import { DAY, ME, type MarketListing } from "../seller/seller-data";

// Profiles and ratings (2026-10-19). Types and small pure helpers shared by the profile store, the profile page,
// listing pages and cards. SAMPLE DATA ONLY: kept in the browser by src/components/profile/profile-store.tsx until
// the profiles, ratings, review_reports and blocks tables exist (docs/decisions.md, 2026-10-19).

// Someone else on the market. Only what a profile shows: never an email, phone number or room number.
export type Person = {
  id: string; // made from the display name ("Maya R." -> "maya-r"); ME for you
  name: string; // first name + last initial (masked identities, docs/mvp.md week 8)
  photo: string | null; // a JPEG data URL, or null for the round initial
  classYear: number | null;
  dorm: string | null; // building only, never a room
  bio: string;
  joinedAt: number;
  replyMins: number | null; // sample stand-in for "usually replies within"; yours is worked out from your messages
};

// Your own profile, as you set it on /profile/edit. Name and photo start from your Google account.
export type MyProfile = {
  firstName: string | null; // null: use the first name on your Google account
  photo: string | null | "google"; // "google": your Google photo; null: the round initial; "/avatars/...": a preset avatar; otherwise an upload
  classYear: number | null;
  dorm: string | null;
  bio: string;
  joinedAt: number;
};

// From your Google sign-in (Supabase user_metadata). All null in the npm run dev preview.
export type GoogleInfo = { firstName: string | null; lastInitial: string | null; photo: string | null };

export type Role = "seller" | "buyer";

// One completed trade between two people: a sold listing in the market store, or an older sample trade.
export type Sale = {
  id: string;
  listingId: string | null; // null for older sample trades that have no listing page any more
  title: string;
  category: Category;
  photo: string | null; // "unsplash:<id>" or a data URL
  price: number; // 0 = given away free
  sellerId: string;
  buyerId: string;
  at: number; // when it was marked sold or given away
};

export type PastSale = Sale & { listingId: null };

// A rating one side of a sale left for the other. One per sale per direction.
export type Rating = {
  id: string;
  saleId: string;
  item: string; // the item's title when it was rated
  from: string; // person id
  to: string; // person id
  toRole: Role; // what `to` was in the sale: rating the seller, or rating the buyer
  stars: number; // 1 to 5
  tags: string[];
  text: string; // up to REVIEW_MAX characters, may be empty
  at: number;
  reply?: { text: string; at: number }; // the rated person's one reply
};

export type ReportReason = "abusive" | "fake" | "other";
export type Report = { ratingId: string; reason: ReportReason; at: number };

// The research log for this feature (docs/mvp.md 4.4). Append-only, ids hashed in the real table.
export type ProfileEventType = "rating_submitted" | "review_replied" | "review_reported" | "user_blocked" | "user_unblocked" | "profile_viewed" | "profile_updated";
export type ProfileEvent = { type: ProfileEventType; at: number; payload: Record<string, string | number | boolean | string[] | null> };

export const RATING_WINDOW = 14 * DAY;
export const REVIEW_MAX = 200;
export const REPLY_MAX = 200;
export const BIO_MAX = 150;

// Quick tags. "As described" only makes sense for what a seller brought, so buyers get "Paid as agreed" instead.
export const tagsFor = (role: Role) => (role === "seller" ? ["On time", "As described", "Friendly", "Easy pickup"] : ["On time", "Paid as agreed", "Friendly", "Easy pickup"]);

export const reportReasons: { key: ReportReason; label: string }[] = [
  { key: "abusive", label: "Abusive or rude" },
  { key: "fake", label: "Not a real sale" },
  { key: "other", label: "Something else" },
];

// Every residence hall the pickup filter knows, for the profile's dorm menu.
// Same lists as the sign-up form (src/lib/kenyon/options.ts, 2026-12-08).
export const dormOptions = kenyonDorms;
export const classYears = classYearsNow();

export const idOfName = (name: string) => (name === ME || name === "You" ? ME : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
export const sellerIdOf = (l: Pick<MarketListing, "sellerId">) => l.sellerId;

// Sold listings with a known buyer, plus the older sample trades, newest first.
export function salesFrom(listings: MarketListing[], past: PastSale[]): Sale[] {
  const live: Sale[] = listings
    .filter((l) => l.status === "sold" && l.soldTo)
    .map((l) => ({
      id: l.id,
      listingId: l.id,
      title: l.title,
      category: l.category,
      photo: l.photos[0] ?? null,
      price: l.soldFor ?? 0,
      sellerId: sellerIdOf(l),
      buyerId: l.soldTo!,
      at: l.changedAt ?? l.endsAt,
    }));
  return [...live, ...past].sort((a, b) => b.at - a.at);
}

export type Summary = { avg: number | null; count: number; tags: { tag: string; count: number }[] };

// Average stars (one decimal) and how often each tag came up, for one person in one role.
export function summaryOf(ratings: Rating[], personId: string, role: Role): Summary {
  const mine = ratings.filter((r) => r.to === personId && r.toRole === role);
  if (!mine.length) return { avg: null, count: 0, tags: [] };
  const counts = new Map<string, number>();
  for (const r of mine) for (const t of r.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return {
    avg: Math.round((mine.reduce((n, r) => n + r.stars, 0) / mine.length) * 10) / 10,
    count: mine.length,
    tags: [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count),
  };
}

// The middle of the gaps between a message from the other person and your next reply, in minutes.
export function medianReplyMins(threads: { messages: { from: "me" | "them"; at: number }[] }[]): number | null {
  const gaps: number[] = [];
  for (const t of threads) {
    let waiting: number | null = null;
    for (const m of t.messages) {
      if (m.from === "them" && waiting === null) waiting = m.at;
      if (m.from === "me" && waiting !== null) {
        gaps.push((m.at - waiting) / 60_000);
        waiting = null;
      }
    }
  }
  if (!gaps.length) return null;
  gaps.sort((a, b) => a - b);
  return Math.round(gaps[Math.floor(gaps.length / 2)]);
}

// "Usually replies within an hour" / "within 3 hours" / "within a day" / "in a few days"
export function replyLabel(mins: number | null): string | null {
  if (mins === null) return null;
  if (mins <= 60) return "Usually replies within an hour";
  if (mins <= 23 * 60) return `Usually replies within ${Math.ceil(mins / 60)} hours`;
  if (mins <= 48 * 60) return "Usually replies within a day";
  return "Usually replies in a few days";
}

export const monthYear = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", year: "numeric" });
export const shortDate = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// Words that would put a phone number, an email address or a room number on a public profile or review.
export function privateInfoIn(text: string): string | null {
  if (/\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b/.test(text)) return "Leave your phone number out. Buyers and sellers can message you here.";
  if (/\S+@\S+\.\S+/.test(text)) return "Leave your email address out. Buyers and sellers can message you here.";
  if (/\b(room|rm\.?|apt\.?|#)\s*\d+/i.test(text)) return "Leave your room number out. Your dorm is enough for pickup.";
  return null;
}
