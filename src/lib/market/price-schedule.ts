// DISPLAY ONLY. Works out what the chip on a card says ("↓ $12 in 14h" or "Free in 3d").
// It never decides a real price: the nightly job in the database does that (CLAUDE.md rule 1).
// Once Supabase exists, the next price and time should come from the database; this file then only formats them.
//
// Curves copied from docs/mvp.md section 4.2. t = fraction of the listing window elapsed,
// p0 = start price, f = floor.
//   hold firm:  p(t) = p0 until t = 0.75, then linear to f
//   moderate:   p(t) = p0 - (p0 - f) * t
//   aggressive: p(t) = f + (p0 - f) * exp(-3t)
//   fixed:      p(t) = p0 (no drops; "Firm" in the listing form, added 2026-10-17)
// When the price reaches the floor, or the end date passes, the listing moves to Free.

export type Curve = "fixed" | "hold" | "moderate" | "aggressive";

export type Schedule = {
  curve: Curve;
  startPrice: number;
  floor: number;
  listedAt: number; // ms since epoch
  endsAt: number; // ms since epoch
};

export type NextStep =
  | { kind: "drop"; price: number; at: number } // price drops to `price` at `at`
  | { kind: "free"; at: number } // goes free at `at`
  | null;

const NIGHTLY_HOUR = 3; // the price job runs at 3:00 local time

export function priceAt(s: Schedule, t: number): number {
  const { startPrice: p0, floor: f } = s;
  const x = Math.min(Math.max(t, 0), 1);
  if (s.curve === "fixed") return p0;
  if (s.curve === "hold") return x < 0.75 ? p0 : p0 - (p0 - f) * ((x - 0.75) / 0.25);
  if (s.curve === "moderate") return p0 - (p0 - f) * x;
  return f + (p0 - f) * Math.exp(-3 * x);
}

// Whole dollars, never below the floor.
const shown = (s: Schedule, p: number) => Math.max(s.floor, Math.round(p));

function nextRun(after: number): number {
  const d = new Date(after);
  d.setHours(NIGHTLY_HOUR, 0, 0, 0);
  if (d.getTime() <= after) d.setDate(d.getDate() + 1);
  return d.getTime();
}

// The first nightly run where the shown price goes below the current price.
// If that step lands on the floor, or no step happens before the end date, the next thing is "free".
export function nextStep(s: Schedule, currentPrice: number, now: number): NextStep {
  if (currentPrice <= 0) return null;
  const span = s.endsAt - s.listedAt;
  for (let run = nextRun(now); run < s.endsAt; run = nextRun(run)) {
    const p = shown(s, priceAt(s, (run - s.listedAt) / span));
    if (p < currentPrice) return p <= s.floor ? { kind: "free", at: run } : { kind: "drop", price: p, at: run };
  }
  return { kind: "free", at: s.endsAt };
}

// "45m", "14h", "3d"
export function timeUntil(at: number, now: number): string {
  const mins = Math.max(1, Math.round((at - now) / 60000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

// Same, spelled out for screen readers: "45 minutes", "14 hours", "3 days"
export function timeUntilLong(at: number, now: number): string {
  const short = timeUntil(at, now);
  const n = parseInt(short);
  const unit = { m: "minute", h: "hour", d: "day" }[short.slice(-1)]!;
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}
