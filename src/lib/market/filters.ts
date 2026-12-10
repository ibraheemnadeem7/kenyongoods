import { nextStep } from "@/lib/market/price-schedule";
import type { Category } from "@/lib/market/listings";
import { currentPrice, lowestOf, scheduleOf, type MarketListing } from "@/components/seller/seller-data";
import { subjectOf } from "@/lib/market/book-subjects";

// The buying page's filters (2026-10-17, "filter rail", option 2 of three on the design canvas): what kind of
// listing, which categories, pickup dorms, a price band, and the sort. Pure functions, so the rail's counts and
// the grid always agree.

export type Kind = "all" | "buy" | "auction" | "free";
export type PriceBand = "any" | "under10" | "10to25" | "25to50" | "over50";
export type SortKey = "newest" | "dropping" | "price";
export type Area = "north" | "south" | "firstyear";

// Parts of campus, by residence hall (Kenyon Residential Life, checked 2026-10-17: Caples, Watson and Bexley are on
// the north end; Hanna and Leonard flank Old Kenyon on south campus; the first-year halls are Gund, Lewis, Mather,
// McBride and Norton). A dorm not listed here only shows under its own name.
export const areas: { key: Area; label: string; dorms: string[] }[] = [
  { key: "north", label: "North campus", dorms: ["Bexley", "Caples", "Watson"] },
  { key: "south", label: "South campus", dorms: ["Hanna", "Leonard", "Old Kenyon"] },
  { key: "firstyear", label: "First-year dorms", dorms: ["Gund", "Lewis", "Mather", "McBride", "Norton"] },
];

export type Filters = {
  query: string;
  kind: Kind;
  cats: Category[];
  areas: Area[];
  dorms: string[];
  price: PriceBand;
  subject: string | null; // Books only, when Books is the one category picked
  course: string | null;
};

export const noFilters: Filters = { query: "", kind: "all", cats: [], areas: [], dorms: [], price: "any", subject: null, course: null };

// The dorms a pickup filter allows: every dorm in the picked areas, plus the dorms picked by name. Empty = any.
export const pickupDorms = (f: Pick<Filters, "areas" | "dorms">) => [...new Set([...areas.filter((a) => f.areas.includes(a.key)).flatMap((a) => a.dorms), ...f.dorms])];

export const kinds: { key: Kind; label: string }[] = [
  { key: "all", label: "All" },
  { key: "buy", label: "Buy now" },
  { key: "auction", label: "Auction" },
  { key: "free", label: "Free" },
];

export const bands: { key: PriceBand; label: string }[] = [
  { key: "any", label: "Any price" },
  { key: "under10", label: "Under $10" },
  { key: "10to25", label: "$10 to $25" },
  { key: "25to50", label: "$25 to $50" },
  { key: "over50", label: "Over $50" },
];

export const sorts: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "dropping", label: "Dropping soonest" },
  { key: "price", label: "Lowest price" },
];

export const categoryNames: Record<Category, string> = {
  books: "Books",
  electronics: "Electronics",
  furniture: "Furniture",
  kitchen: "Kitchen",
  clothing: "Clothing",
  sports: "Sports",
};

export const kindOf = (l: MarketListing): Exclude<Kind, "all"> =>
  l.status === "free" ? "free" : l.format === "auction" ? "auction" : "buy";

export function bandOf(price: number): Exclude<PriceBand, "any"> {
  if (price < 10) return "under10";
  if (price <= 25) return "10to25";
  if (price <= 50) return "25to50";
  return "over50";
}

export const booksOnly = (f: Filters) => f.cats.length === 1 && f.cats[0] === "books";

// Everything that passes the filters, optionally ignoring one of them (for that filter's own counts).
export function applyFilters(list: MarketListing[], f: Filters, now: number, ignore?: "kind" | "cats" | "dorms" | "price"): MarketListing[] {
  const q = f.query.trim().toLowerCase();
  return list.filter((l) => {
    if (q && !`${l.title} ${l.where} ${l.category}`.toLowerCase().includes(q)) return false;
    if (ignore !== "kind" && f.kind !== "all" && kindOf(l) !== f.kind) return false;
    if (ignore !== "cats" && f.cats.length && !f.cats.includes(l.category)) return false;
    // Books have a course code instead of a pickup dorm, so a pickup filter leaves them out.
    if (ignore !== "dorms" && (f.areas.length || f.dorms.length) && (l.category === "books" || !pickupDorms(f).includes(l.where))) return false;
    if (ignore !== "price" && f.price !== "any" && bandOf(currentPrice(l, now)) !== f.price) return false;
    if (booksOnly(f) && f.subject && subjectOf(l.where) !== f.subject) return false;
    if (booksOnly(f) && f.course && l.where !== f.course) return false;
    return true;
  });
}

// When the listing next changes for a buyer: its next nightly drop, the end of an auction, or its end date.
export function nextChangeAt(l: MarketListing, now: number): number {
  if (l.status !== "active") return Number.POSITIVE_INFINITY;
  if (l.format === "auction") return l.endsAt;
  const floor = l.afterEnd === "remove" ? lowestOf(l) - 1 : l.floor;
  return nextStep({ ...scheduleOf(l), floor }, currentPrice(l, now), now)?.at ?? l.endsAt;
}

export function sortListings(list: MarketListing[], sort: SortKey, now: number): MarketListing[] {
  const out = [...list];
  if (sort === "price") out.sort((a, b) => currentPrice(a, now) - currentPrice(b, now) || b.listedAt - a.listedAt);
  else if (sort === "dropping") out.sort((a, b) => nextChangeAt(a, now) - nextChangeAt(b, now) || b.listedAt - a.listedAt);
  else out.sort((a, b) => b.listedAt - a.listedAt);
  return out;
}
