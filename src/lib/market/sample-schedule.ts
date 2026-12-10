import type { Listing } from "@/lib/market/listings";
import type { Curve, Schedule } from "@/lib/market/price-schedule";

// SAMPLE DATA ONLY, until listings come from Supabase (where start_price, floor_price, curve and
// end_date are real columns). Each sample item gets a curve and floor here. Its window length is
// fitted so the item's current sample price sits on its curve, which keeps the chips believable.

type Plan = { curve: Curve; floor?: number; days?: number };

const plans: Record<string, Plan> = {
  // Books: sellers usually set a floor.
  b1: { curve: "moderate", floor: 10 }, b2: { curve: "hold", floor: 12, days: 21 }, b3: { curve: "aggressive", floor: 15 },
  b4: { curve: "hold", floor: 8, days: 14 }, b5: { curve: "moderate", floor: 8 }, b6: { curve: "moderate", floor: 12, days: 3 },
  b7: { curve: "moderate", floor: 4, days: 14 }, b8: { curve: "aggressive", floor: 10 }, b9: { curve: "hold", floor: 4, days: 10 },
  b10: { curve: "moderate", floor: 20 }, b11: { curve: "moderate", floor: 2, days: 10 }, b12: { curve: "moderate", floor: 12 },
  b13: { curve: "hold", floor: 10, days: 21 }, b14: { curve: "moderate", floor: 6, days: 14 }, b15: { curve: "aggressive", floor: 5 },
  // Everything else: most go all the way to free.
  e1: { curve: "moderate", days: 14 }, e2: { curve: "aggressive" }, e3: { curve: "hold", days: 10 }, e4: { curve: "moderate" },
  e5: { curve: "moderate", days: 14 }, f1: { curve: "aggressive" }, f2: { curve: "moderate", days: 10 }, f3: { curve: "moderate" },
  f5: { curve: "hold", days: 12 }, k1: { curve: "moderate", floor: 28, days: 5 }, k2: { curve: "moderate" }, k3: { curve: "hold", days: 14 },
  c1: { curve: "moderate" }, c2: { curve: "hold", days: 14 }, c3: { curve: "aggressive" }, c5: { curve: "moderate", days: 10 },
  s1: { curve: "moderate" }, s3: { curve: "moderate", days: 14 }, s4: { curve: "aggressive" }, s5: { curve: "hold", days: 10 },
};

const ageMs = (age: string) => parseInt(age) * ({ m: 60_000, h: 3_600_000, d: 86_400_000 }[age.slice(-1)] ?? 60_000);

// Fraction of the window that must have passed for the curve to be at `price` (only used to fit sample windows).
function elapsedFor(curve: Curve, p0: number, f: number, price: number): number {
  const share = (p0 - price) / (p0 - f); // 0 = start price, 1 = floor
  if (curve === "moderate") return share;
  if (curve === "hold") return 0.75 + 0.25 * share;
  return -Math.log(1 - share) / 3;
}

export function sampleSchedule(item: Listing, now: number): Schedule | null {
  const plan = plans[item.id];
  if (!plan || item.price === 0) return null;
  const startPrice = item.was ?? item.price;
  const floor = plan.floor ?? 0;
  const listedAt = now - ageMs(item.age);
  let days = plan.days ?? 14;
  if (!plan.days && item.was) {
    const t = elapsedFor(plan.curve, startPrice, floor, item.price + 0.5); // +0.5: just after the last rounded step
    if (t > 0 && t < 1) days = ageMs(item.age) / t / 86_400_000;
  }
  return { curve: plan.curve, startPrice, floor, listedAt, endsAt: listedAt + days * 86_400_000 };
}
