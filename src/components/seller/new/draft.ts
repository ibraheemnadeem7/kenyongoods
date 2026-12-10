import type { Category } from "@/lib/market/listings";
import type { Curve } from "@/lib/market/price-schedule";
import { DAY, photoSrc, type Format, type SellerListing } from "../seller-data";
import type { Suggestion } from "./ai-fill";

// Everything the New listing form collects. Stays in the browser until Publish.
// `stored` is set for photos that came from a saved listing (being edited), so they're kept as they are.
export type Photo = { url: string; name: string; stored?: string };

// "free": move to the Free tab at the end (or when it reaches the lowest price). docs/mvp.md default.
// "remove": stop at the lowest price (at least $1) and take the listing down at the end.
export type EndAction = "free" | "remove";

export type Draft = {
  photos: Photo[];
  title: string;
  category: Category | null;
  condition: string | null;
  where: string;
  description: string;
  format: Format; // Buy now (drops every night) or Auction (highest bid wins)
  price: string; // Buy now: starting price. Auction: starting bid.
  days: number;
  customDays: boolean; // picked an end date instead of 7/14/21/30
  endAction: EndAction; // what happens if it hasn't sold by the end date
  curve: Curve;
  useFloor: boolean;
  floor: string;
  aiRaw: Suggestion | null; // what the model suggested, kept to save next to the final listing
};

export const emptyDraft: Draft = {
  photos: [],
  title: "",
  category: null,
  condition: null,
  where: "",
  description: "",
  format: "buy",
  price: "",
  days: 14,
  customDays: false,
  endAction: "free",
  curve: "moderate",
  useFloor: false,
  floor: "",
  aiRaw: null,
};

export const categories: { key: Category; label: string }[] = [
  { key: "books", label: "Books" },
  { key: "electronics", label: "Electronics" },
  { key: "furniture", label: "Furniture" },
  { key: "kitchen", label: "Kitchen" },
  { key: "clothing", label: "Clothing" },
  { key: "sports", label: "Sports" },
];

// docs/mvp.md 4.1: new / like new / good / worn
export const conditions = ["New", "Like new", "Good", "Worn"];

export const dorms = ["Bexley", "Caples", "Gund", "Hanna", "Leonard", "Lewis", "Mather", "McBride", "Norton", "Old Kenyon", "Watson", "Other"];

export const lengths = [7, 14, 21, 30];
export const MAX_DAYS = 90; // furthest custom end date

// The two price plans a seller picks from (2026-10-17). Older sample listings may still use "hold" or
// "aggressive"; those keep working, they just aren't offered any more.
export const curves: { key: Curve; name: string; line: string }[] = [
  { key: "fixed", name: "Firm", line: "Stays at your price the whole time." },
  { key: "moderate", name: "Decay", line: "A little lower every night." },
];
const retired: Partial<Record<Curve, string>> = { hold: "Hold firm", aggressive: "Fast" };
export const curveName = (c: Curve) => curves.find((x) => x.key === c)?.name ?? retired[c] ?? "Decay";

export const whole = (s: string) => Math.max(0, Math.floor(Number(s) || 0));
export const startOf = (d: Draft) => Math.min(999, whole(d.price));
// Firm listings never drop, so they have no lowest price.
export const floorOf = (d: Draft) => (d.useFloor && d.curve !== "fixed" ? Math.min(Math.max(0, startOf(d) - 1), whole(d.floor)) : 0);
// The lowest price the item will show: "Take it down" listings never go below $1.
export const lowestOf = (d: Draft) => (d.endAction === "remove" ? Math.max(1, floorOf(d)) : floorOf(d));

// What's still missing on each step (empty = ready to move on).
export function missing(d: Draft, step: number): string {
  if (step === 0 && !d.photos.length) return "Add at least one photo";
  if (step === 1 && !d.title.trim()) return "Add a title";
  if (step === 1 && !d.category) return "Pick a category";
  if (step === 1 && !d.condition) return "Pick a condition";
  if (step === 1 && !d.where.trim()) return d.category === "books" ? "Add the course code" : "Pick a pickup spot";
  if (step === 2 && startOf(d) < 1) return d.format === "auction" ? "Add a starting bid" : "Add a starting price";
  if (step === 2 && (d.days < 1 || d.days > MAX_DAYS)) return "Pick an end date";
  return "";
}

// The form, filled in from a saved listing (for /sell/[id]/edit). "List it for" counts the days left.
export function draftFrom(l: SellerListing, now: number): Draft {
  const days = Math.min(MAX_DAYS, Math.max(1, Math.ceil((l.endsAt - now) / DAY)));
  return {
    photos: l.photos.map((p, i) => ({ url: photoSrc(p, 800), name: `Photo ${i + 1}`, stored: p })),
    title: l.title,
    category: l.category,
    condition: l.condition,
    where: l.where,
    description: l.description,
    format: l.format,
    price: String(l.startPrice),
    days,
    customDays: !lengths.includes(days),
    endAction: l.afterEnd,
    curve: l.curve,
    useFloor: l.floor > 0,
    floor: l.floor > 0 ? String(l.floor) : "",
    aiRaw: null,
  };
}

// True when the price plan itself changed (not just the end date), so the schedule starts again from today.
export const planChanged = (a: Draft, b: Draft) =>
  a.format !== b.format || startOf(a) !== startOf(b) || (a.format === "buy" && (a.curve !== b.curve || floorOf(a) !== floorOf(b)));
