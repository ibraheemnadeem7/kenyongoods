import type { MarketListing } from "@/components/seller/seller-data";

import type { Category } from "./listings";

// The impact page's numbers (/impact, docs/feature-inventory.md section 4.12). Pure functions, no UI.
//
// What counts: a listing that found a new owner, meaning sold (status "sold" with a price) or given away
// (status "sold" with soldFor 0). Listings still for sale, or turned Free but not claimed yet, don't count.
// Weights are ESTIMATES of a typical item, in pounds: a keyword in the title wins, otherwise the category
// average. They are shown on the page under "How we count", so anyone can check them.

export const categoryPounds: Record<Category, number> = {
  furniture: 30,
  kitchen: 10,
  electronics: 6,
  sports: 10,
  clothing: 2,
  books: 2,
};

// First match wins, so longer, more specific words come first.
export const keywordPounds: [RegExp, number, string][] = [
  [/couch|sofa|futon/i, 70, "Couch or futon"],
  [/mini ?fridge|fridge/i, 45, "Mini fridge"],
  [/armchairs/i, 80, "Pair of armchairs"],
  [/armchair/i, 40, "Armchair"],
  [/desk(?! chair| lamp)/i, 40, "Desk"],
  [/bookshelf|dresser/i, 35, "Bookshelf or dresser"],
  [/microwave/i, 30, "Microwave"],
  [/bike/i, 30, "Bike"],
  [/dumbbells/i, 30, "Dumbbells, pair"],
  [/tv|monitor/i, 12, "TV or monitor"],
  [/printer|espresso/i, 15, "Printer or espresso machine"],
  [/desk chair|chair/i, 15, "Chair"],
  [/nightstand/i, 15, "Nightstand"],
  [/rug/i, 8, "Rug"],
  [/lamp/i, 5, "Lamp"],
];

export const MINI_FRIDGE_LB = 45; // for the "about as heavy as N mini fridges" line

export function poundsOf(l: { title: string; category: Category }): number {
  const hit = keywordPounds.find(([re]) => re.test(l.title));
  return hit ? hit[1] : categoryPounds[l.category];
}

export const rehomed = (l: MarketListing) => l.status === "sold";

export type Saved = {
  id: string;
  title: string;
  category: Category;
  where: string; // dorm, or course code for books
  pounds: number;
  price: number; // 0 when given away
  at: number; // ms, when it found a new owner
};

export function savedOf(listings: MarketListing[]): Saved[] {
  return listings.filter(rehomed).map((l) => ({
    id: l.id,
    title: l.title,
    category: l.category,
    where: l.where,
    pounds: poundsOf(l),
    price: l.soldFor ?? 0,
    at: l.changedAt ?? l.listedAt,
  }));
}

export type Impact = {
  pounds: number;
  items: number;
  freeItems: number;
  dollars: number;
  recent: Saved[]; // newest first
  dorms: { dorm: string; items: number; pounds: number }[]; // most pounds first
  categories: { category: Category; items: number; pounds: number }[]; // most pounds first
};

export function impactOf(saved: Saved[], dormNames: readonly string[]): Impact {
  const dormSet = new Set(dormNames);
  const dorms = new Map<string, { items: number; pounds: number }>();
  const cats = new Map<Category, { items: number; pounds: number }>();
  for (const s of saved) {
    if (dormSet.has(s.where)) {
      const d = dorms.get(s.where) ?? { items: 0, pounds: 0 };
      dorms.set(s.where, { items: d.items + 1, pounds: d.pounds + s.pounds });
    }
    const c = cats.get(s.category) ?? { items: 0, pounds: 0 };
    cats.set(s.category, { items: c.items + 1, pounds: c.pounds + s.pounds });
  }
  return {
    pounds: saved.reduce((n, s) => n + s.pounds, 0),
    items: saved.length,
    freeItems: saved.filter((s) => s.price === 0).length,
    dollars: saved.reduce((n, s) => n + s.price, 0),
    recent: [...saved].sort((a, b) => b.at - a.at),
    dorms: [...dorms].map(([dorm, v]) => ({ dorm, ...v })).sort((a, b) => b.pounds - a.pounds || a.dorm.localeCompare(b.dorm)),
    categories: [...cats].map(([category, v]) => ({ category, ...v })).sort((a, b) => b.pounds - a.pounds),
  };
}

// The milestone in the top banner: the biggest one passed, or null below the first.
const milestones = [250, 500, 1000, 2000, 4000, 6000, 10000, 20000, 40000];
export function milestoneOf(pounds: number): string | null {
  const m = [...milestones].reverse().find((x) => pounds >= x);
  if (!m) return null;
  return m >= 2000 ? `${m / 2000} ton${m === 2000 ? "" : "s"}` : `${m.toLocaleString("en-US")} lb`;
}

// The "What are you clearing out?" box: rough pounds for each pick.
export const clearOuts = [
  { key: "one", label: "One thing", pounds: 15 },
  { key: "box", label: "A box", pounds: 25 },
  { key: "half", label: "Half my room", pounds: 80 },
  { key: "all", label: "My whole room", pounds: 160 },
] as const;

// "2h ago", "3d ago", "just now": short times for the live feed.
export function agoText(at: number, now: number): string {
  const m = Math.max(0, Math.round((now - at) / 60_000));
  if (m < 2) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d < 60 ? `${d}d ago` : `${Math.round(d / 30)}mo ago`;
}
