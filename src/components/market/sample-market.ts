import { listings as v7Listings } from "@/lib/market/listings";
import { sampleSchedule } from "@/lib/market/sample-schedule";
import { idOfName } from "../profile/people";
import { DAY, HOUR, ME, type Bid, type MarketListing } from "../seller/seller-data";
import type { Thread } from "./thread-types";

// SAMPLE DATA ONLY. The starting state of the shared store: your own listings (the seller side), everyone
// else's (the buyer feed, built from the v7 sample listings), a few auctions with bids, and message threads.
// Replaced by Supabase once the listings, bids, threads and messages tables exist.

export type MarketData = { version: 1; seededAt: number; listings: MarketListing[]; threads: Thread[] };

const sellers = ["Maya R.", "Ethan C.", "Nora L.", "Ben A.", "Grace H.", "Leo M.", "Ava D.", "Owen F.", "Zoe K.", "Isaac W."];

// Already in your own sample listings, so left out of the feed to avoid look-alike duplicates.
const yoursAlready = new Set(["f3", "k1", "b1", "f4"]);

// Sample listings from other sellers that are auctions instead of Buy now.
const auctions: Record<string, { startBid: number; endsInH: number; bids: [number, string][] }> = {
  e2: { startBid: 40, endsInH: 20, bids: [[40, "Dana W."], [45, ME], [48, "Dana W."]] },
  s1: { startBid: 50, endsInH: 72, bids: [[50, "Marcus T."], [55, "Jules P."]] },
  f1: { startBid: 30, endsInH: 50, bids: [] },
  b10: { startBid: 25, endsInH: 96, bids: [[27, "Hana Y."]] },
  // More auctions (2026-11-07) so every auction state shows: ending within hours with a bidding war, you as the
  // top bidder, one bid so far, and a long one with no bids yet.
  k3: { startBid: 30, endsInH: 3, bids: [[30, "Hana Y."], [32, "Marcus T."], [35, "Jules P."], [38, "Dana W."]] },
  e4: { startBid: 15, endsInH: 30, bids: [[15, "Marcus T."], [17, ME]] },
  s3: { startBid: 20, endsInH: 8, bids: [[20, "Jules P."]] },
  c2: { startBid: 25, endsInH: 120, bids: [] },
};

const notes: Record<string, string> = {
  e1: "1080p, works great. Comes with the stand and an HDMI cable.",
  e2: "Noise cancelling still works well. Case included.",
  e5: "Cherry MX Brown switches, full size, USB-C.",
  s1: "Front tire needs a new tube, otherwise rides fine. Lock not included.",
  f1: "Two matching armchairs. Small stain on one arm (see photo). Must take both.",
  b10: "Barely used. No online access code.",
  k3: "Makes great espresso. I'm moving abroad, so it has to go.",
  e4: "Prints and scans. About half the ink left.",
  s3: "Two 15 lb dumbbells with rubber grips.",
  c2: "Real leather, size L. Worn a few times.",
};

const ageMs = (age: string) => parseInt(age) * ({ m: 60_000, h: HOUR, d: DAY }[age.slice(-1)] ?? 60_000);

function others(now: number): MarketListing[] {
  return v7Listings
    .filter((l) => !yoursAlready.has(l.id))
    .map((l, i): MarketListing => {
      const base = {
        id: l.id,
        sellerId: idOfName(sellers[i % sellers.length]),
        sellerName: sellers[i % sellers.length],
        title: l.title,
        category: l.category,
        condition: l.condition ?? "Good",
        where: l.where,
        description: notes[l.id] ?? "",
        photos: [`unsplash:${l.photo}`],
        views: 5 + ((i * 37) % 60),
        messages: 0,
        bids: [] as Bid[],
      };
      const listedAt = now - ageMs(l.age);
      const auction = auctions[l.id];
      if (auction) {
        const endsAt = now + auction.endsInH * HOUR;
        const gap = (now - listedAt) / (auction.bids.length + 1);
        return {
          ...base,
          format: "auction",
          startPrice: auction.startBid,
          floor: 0,
          curve: "moderate",
          afterEnd: "free",
          listedAt,
          endsAt,
          status: "active",
          bids: auction.bids.map(([amount, by], j) => ({ amount, by: idOfName(by), name: by === ME ? "You" : by, at: listedAt + (j + 1) * gap })),
        };
      }
      if (l.price === 0) {
        return { ...base, format: "buy", startPrice: l.was ?? 10, floor: 0, curve: "moderate", afterEnd: "free", listedAt, endsAt: now, status: "free", changedAt: now - HOUR };
      }
      const s = sampleSchedule(l, now);
      return {
        ...base,
        format: "buy",
        startPrice: s?.startPrice ?? l.price,
        floor: s?.floor ?? 0,
        curve: s?.curve ?? "moderate",
        afterEnd: "free",
        listedAt: s?.listedAt ?? listedAt,
        endsAt: s?.endsAt ?? listedAt + 14 * DAY,
        status: "active",
      };
    });
}

function yours(now: number): MarketListing[] {
  const at = (daysAgo: number) => now - daysAgo * DAY;
  const mine = { sellerId: ME, sellerName: "You", messages: 0, bids: [] as Bid[] };
  return [
    { ...mine, id: "my1", title: "Desk chair", category: "furniture", condition: "Good", where: "Mather", description: "Adjustable height, armrests fold up.", photos: ["unsplash:photo-1688578735352-9a6f2ac3b70a"], format: "buy", startPrice: 50, floor: 0, curve: "moderate", afterEnd: "free", listedAt: at(4), endsAt: at(4) + 14 * DAY, status: "active", views: 38 },
    { ...mine, id: "my2", title: "Mini fridge, 3.1 cu ft", category: "kitchen", condition: "Very good · cleaned", where: "Mather", description: "Small freezer section. Cleaned and defrosted.", photos: ["unsplash:photo-1540961403310-79825242906e"], format: "buy", startPrice: 55, floor: 15, curve: "moderate", afterEnd: "free", listedAt: at(2), endsAt: at(2) + 10 * DAY, status: "active", views: 61 },
    { ...mine, id: "my3", title: "Calculus, 8th edition", category: "books", condition: "Good · some highlighting", where: "MATH 111", description: "", photos: ["unsplash:photo-1725869973689-425c74f79a48"], format: "buy", startPrice: 30, floor: 0, curve: "fixed", afterEnd: "remove", listedAt: at(1), endsAt: at(1) + 21 * DAY, status: "active", views: 12 },
    { ...mine, id: "my6", title: "Area rug, 5x7", category: "furniture", condition: "Good", where: "Mather", description: "Gray and cream. Vacuumed, no stains.", photos: ["unsplash:photo-1600166898405-da9535204843"], format: "auction", startPrice: 20, floor: 0, curve: "moderate", afterEnd: "free", listedAt: at(3), endsAt: at(3) + 7 * DAY, status: "active", views: 29, bids: [{ amount: 22, by: "alex-m", name: "Alex M.", at: at(2) }, { amount: 26, by: "priya-s", name: "Priya S.", at: at(1) }] },
    { ...mine, id: "my4", title: "Floor lamp", category: "furniture", condition: "Good", where: "Mather", description: "", photos: ["unsplash:photo-1494438639946-1ebd1d20bf85"], format: "buy", startPrice: 20, floor: 0, curve: "moderate", afterEnd: "free", listedAt: at(12), endsAt: now - 5 * HOUR, status: "free", views: 44, changedAt: now - 5 * HOUR },
    { ...mine, id: "my5", title: "Bluetooth speaker", category: "electronics", condition: "Like new", where: "Mather", description: "", photos: ["unsplash:photo-1589003077984-894e133dabab"], format: "buy", startPrice: 25, floor: 0, curve: "moderate", afterEnd: "free", listedAt: at(9), endsAt: at(9) + 14 * DAY, status: "sold", views: 52, soldFor: 18, soldTo: "chris-l", soldToName: "Chris L.", changedAt: at(3) },
  ];
}

function threads(now: number): Thread[] {
  const ago = (h: number) => now - h * HOUR;
  let n = 0;
  const msg = (from: "me" | "them", body: string, h: number) => ({ id: `seed-${n++}`, from, body, at: ago(h) });
  return [
    { id: "t1", listingId: "my1", role: "selling", otherId: "jordan-p", otherName: "Jordan P.", readAt: ago(23), messages: [msg("them", "Hi! Is the desk chair still available?", 24), msg("me", "Yes! It's in Mather.", 23), msg("them", "Could I pick it up Thursday after 4?", 3)] },
    { id: "t2", listingId: "my2", role: "selling", otherId: "sam-k", otherName: "Sam K.", readAt: ago(29), messages: [msg("them", "Does the fridge have a freezer section?", 30), msg("me", "A small one, yes.", 29), msg("them", "Great. Would you take $30?", 5)] },
    { id: "t3", listingId: "my2", role: "selling", otherId: "riley-t", otherName: "Riley T.", readAt: ago(18), messages: [msg("them", "Hi, is the fridge still for sale?", 20), msg("them", "I can come by tonight if so.", 19)] },
    { id: "t4", listingId: "my5", role: "selling", otherId: "chris-l", otherName: "Chris L.", readAt: ago(70), messages: [msg("them", "I'll take the speaker for $18.", 74), msg("me", "Deal. Meet in the Mather lobby at 5?", 73), msg("them", "See you then!", 72)] },
    { id: "t5", listingId: "my4", role: "selling", otherId: "taylor-b", otherName: "Taylor B.", readAt: ago(5), messages: [msg("them", "Can I grab the lamp now that it's free?", 4)] },
    { id: "t6", listingId: "my6", role: "selling", otherId: "alex-m", otherName: "Alex M.", readAt: ago(30), messages: [msg("them", "Is the rug machine washable?", 31), msg("me", "No, spot clean only.", 30)] },
    { id: "t7", listingId: "e5", role: "buying", otherId: "owen-f", otherName: "Owen F.", readAt: ago(46), messages: [msg("me", "Hi, which switches does it have?", 48), msg("them", "Cherry MX Brown. Happy to let you try it.", 47)] },
  ];
}

export function seedMarket(now: number): MarketData {
  const listings = [...yours(now), ...others(now)];
  // A buying thread is with that listing's seller.
  const named = threads(now).map((t) => {
    const l = t.role === "buying" ? listings.find((x) => x.id === t.listingId) : undefined;
    return l ? { ...t, otherId: l.sellerId, otherName: l.sellerName } : t;
  });
  return { version: 1, seededAt: now, listings, threads: named };
}
