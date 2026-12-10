import type { Saved } from "@/lib/market/impact";
import { poundsOf } from "@/lib/market/impact";
import type { Category } from "@/lib/market/listings";
import { DAY, HOUR } from "../seller/seller-data";

// SAMPLE DATA ONLY. Made-up past sales and giveaways from earlier move-outs, so the impact page (/impact) has
// something to show before the database exists. Always the same list (a fixed seed), with times counted back
// from now. The page labels these as sample numbers. Replaced by a Supabase query of sold listings.

const titles: Record<Category, string[]> = {
  furniture: ["Desk chair", "Floor lamp", "Bookshelf, white", "Nightstand", "Futon", "Area rug", "Desk lamp", "Armchair", "Small desk", "Dresser"],
  kitchen: ["Mini fridge", "Microwave", "Electric kettle", "Pots and pans", "Rice cooker", "Plates and bowls", "Toaster"],
  electronics: ["Monitor", "Bluetooth speaker", "Desk fan", "Keyboard", "Printer", "Headphones", "TV, 32 inch"],
  sports: ["Yoga mat", "Road bike", "Tennis racket", "Dumbbells", "Skateboard", "Frisbee set"],
  clothing: ["Winter coat", "Rain boots", "Hoodie", "Backpack", "Hiking boots", "Formal dress"],
  books: ["Calculus textbook", "Intro Microeconomics", "General Chemistry", "Psychology textbook", "Norton Anthology", "Intro Biology"],
};
const prices: Record<Category, [number, number]> = {
  furniture: [5, 60],
  kitchen: [8, 70],
  electronics: [10, 80],
  sports: [5, 90],
  clothing: [5, 40],
  books: [5, 45],
};
// Dorms show up with different weights, so the ranking has a clear leader and a tail.
const dorms = ["Mather", "Mather", "Mather", "Old Kenyon", "Old Kenyon", "Caples", "Caples", "Gund", "Gund", "Leonard", "Leonard", "McBride", "Hanna", "Norton", "Watson", "Lewis", "Bexley"];
const courses = ["MATH 111", "ECON 101", "CHEM 121", "PSYC 100", "ENGL 103", "BIOL 115"];
const cats: Category[] = ["furniture", "furniture", "furniture", "kitchen", "kitchen", "electronics", "electronics", "sports", "clothing", "clothing", "books", "books"];

export function sampleImpactHistory(now: number): Saved[] {
  let seed = 484;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];

  const out: Saved[] = [];
  for (let i = 0; i < 260; i++) {
    const category = pick(cats);
    const title = pick(titles[category]);
    const free = rand() < 0.3;
    const [lo, hi] = prices[category];
    // The first few happened in the last day, so the feed looks live; the rest spread over the past 150 days.
    const at = i < 8 ? now - (i * 2.5 + 0.4) * HOUR : now - (1 + rand() * 149) * DAY;
    out.push({
      id: `past-${i}`,
      title,
      category,
      where: category === "books" ? pick(courses) : pick(dorms),
      pounds: poundsOf({ title, category }),
      price: free ? 0 : Math.round(lo + rand() * (hi - lo)),
      at,
    });
  }
  return out;
}
