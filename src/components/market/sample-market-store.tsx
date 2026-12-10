"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { DAY, ME, currentPrice, lowestOf, minNextBid, topBid, type MarketListing } from "../seller/seller-data";
import { MarketCtx, type Store } from "./market-context";
import { seedMarket, type MarketData } from "./sample-market";
import { firstAsk, withSellerLine } from "@/lib/market/line";

// The sample marketplace for this browser (used when the app has no Supabase keys): everyone's listings, bids and message threads, shared by the buyer
// side (/, /listings/[id]), the seller side (/sell) and the inbox (/messages).
// SAMPLE DATA ONLY: starts from src/components/market/sample-market.ts and is saved in localStorage, so it
// survives reloads and stays in sync across tabs. "Reset sample data" puts it back. Replaced by Supabase
// queries and server actions once the tables exist; nothing here decides a real price (CLAUDE.md rule 1).

// v2 (2026-11-07): more sample auctions. A new key starts everyone on fresh sample data, so the auctions are live.
const KEY = "kenyon-market:sample-v3"; // v3 (2026-11-09): Spring 2027 sample books


function load(): MarketData | null {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? (JSON.parse(raw) as MarketData) : null;
    return data?.version === 1 && Array.isArray(data.listings) && Array.isArray(data.threads) ? data : null;
  } catch {
    return null;
  }
}

function save(data: MarketData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Full or blocked storage: keep working for this visit; changes just won't survive a reload.
  }
}

// What the nightly job and the end dates would have done by `now` (display only, see the note at the top):
// an auction that has ended goes to its top bidder; anything else past its end date, or a Buy now price that
// has reached its floor, turns free or comes down, as the seller chose.
function settle(listings: MarketListing[], now: number): MarketListing[] {
  let changed = false;
  const out: MarketListing[] = [];
  for (const l of listings) {
    if (l.status !== "active") {
      out.push(l);
      continue;
    }
    const ended = l.endsAt <= now;
    const top = topBid(l);
    if (l.format === "auction" && ended && top) {
      out.push({ ...l, status: "sold", soldFor: top.amount, soldTo: top.by, soldToName: top.name, changedAt: l.endsAt });
      changed = true;
    } else if (ended || (l.format === "buy" && l.afterEnd === "free" && currentPrice(l, now) <= l.floor)) {
      changed = true;
      if (l.afterEnd === "free") out.push({ ...l, status: "free", changedAt: Math.min(now, l.endsAt) });
    } else out.push(l);
  }
  return changed ? out : listings;
}

const replies = [
  "Hi! Yes, it's still available. When works for you?",
  "Thanks for reaching out! It's still here. I'm free most afternoons.",
  "Hey! Still available. Want to meet at Peirce?",
];

let counter = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function SampleMarketProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState<number | null>(null);
  const [data, setData] = useState<MarketData | null>(null);
  const [justListed, setJustListed] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  // Load (or seed) after mount, then keep the clock moving and settle anything that has ended.
  useEffect(() => {
    const t = Date.now();
    const start = load() ?? seedMarket(t);
    /* eslint-disable react-hooks/set-state-in-effect -- saved data lives in the browser, so it's read after mount */
    setNow(t);
    setData({ ...start, listings: settle(start.listings, t) });
    /* eslint-enable react-hooks/set-state-in-effect */
    const tick = setInterval(() => {
      const n = Date.now();
      setNow(n);
      setData((d) => (d ? { ...d, listings: settle(d.listings, n) } : d));
    }, 30_000);
    // Another tab changed the data: pick it up.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      const next = load();
      if (next) setData(next);
    };
    window.addEventListener("storage", onStorage);
    const pending = timers.current;
    return () => {
      clearInterval(tick);
      window.removeEventListener("storage", onStorage);
      pending.forEach((id) => clearTimeout(id));
    };
  }, []);

  // Save every change.
  useEffect(() => {
    if (data) save(data);
  }, [data]);

  const change = useCallback((f: (d: MarketData) => MarketData) => setData((d) => (d ? f(d) : d)), []);
  const updateListing = useCallback(
    (id: string, f: (l: MarketListing, t: number) => MarketListing) =>
      change((d) => ({ ...d, listings: d.listings.map((l) => (l.id === id ? f(l, Date.now()) : l)) })),
    [change],
  );

  const listings = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const t of data.threads) {
      if (t.role !== "selling") continue;
      counts.set(t.listingId, (counts.get(t.listingId) ?? 0) + t.messages.filter((m) => m.from === "them").length);
    }
    return data.listings.map((l) => (l.sellerId === ME ? { ...l, messages: counts.get(l.id) ?? 0 } : l));
  }, [data]);

  // Places in line: worked out from your selling conversations; in your buying ones, other sample buyers are
  // imagined, so the number there is a stand-in (1 to 3, the same each time for a listing).
  const threads = useMemo(
    () =>
      withSellerLine(data?.threads ?? []).map((t) =>
        t.role === "buying" && firstAsk(t) !== null ? { ...t, place: 1 + ([...t.listingId].reduce((n, c) => n + c.charCodeAt(0), 0) % 3) } : t,
      ),
    [data],
  );
  const unread = useMemo(() => threads.reduce((n, t) => n + t.messages.filter((m) => m.from === "them" && m.at > t.readAt).length, 0), [threads]);

  // Sold or given away: everyone else who messaged gets the automatic note (as the database does in 0007_line.sql).
  const noteLine = (listingId: string, to: string | undefined, free: boolean) =>
    change((d) => ({
      ...d,
      threads: d.threads.map((x) =>
        x.listingId === listingId && x.role === "selling" && x.otherId !== to && firstAsk(x) !== null
          ? {
              ...x,
              messages: [
                ...x.messages,
                { id: uid("m"), from: "me", body: `Automatic note: this item has been ${free ? "given away" : "sold"}. Thanks for your interest!`, at: Date.now(), auto: true },
              ],
            }
          : x,
      ),
    }));

  const store: Store = {
    live: false,
    signedIn: true,
    now,
    listings,
    threads,
    unread,
    justListed,
    clearJustListed: () => setJustListed(null),

    add: async (input, days) => {
      const t = Date.now();
      const id = `new-${t.toString(36)}`;
      const l: MarketListing = { ...input, id, sellerId: ME, sellerName: "You", status: "active", views: 0, messages: 0, bids: [], listedAt: t, endsAt: t + days * DAY };
      change((d) => ({ ...d, listings: [l, ...d.listings] }));
      setJustListed(id);
      return null;
    },

    // Details always change in place. A new price plan starts again from today (restart), and a new length
    // moves the end date. Once an auction has bids, or a listing has turned free or sold, its plan is locked.
    edit: async (id, input, { restart, days }) => {
      updateListing(id, (l, t) => {
        if (l.bids.length || l.status !== "active") {
          const { title, category, condition, where, description, photos } = input;
          return { ...l, title, category, condition, where, description, photos };
        }
        const next = { ...l, ...input };
        if (restart) next.listedAt = t;
        if (days !== null) next.endsAt = t + days * DAY;
        return next;
      });
      return null;
    },

    markSold: async (id, buyer) => {
      const l = data?.listings.find((x) => x.id === id);
      const top = l?.format === "auction" ? topBid(l) : null;
      updateListing(id, (l, t) => ({ ...l, status: "sold", soldFor: top ? top.amount : currentPrice(l, t), soldTo: top?.by ?? buyer?.id, soldToName: top?.name ?? buyer?.name, changedAt: t }));
      noteLine(id, top?.by ?? buyer?.id, false);
      return null;
    },

    giveAway: async (id, to) => {
      if (data?.listings.find((x) => x.id === id)?.status !== "free") return null;
      updateListing(id, (l, t) => ({ ...l, status: "sold", soldFor: 0, soldTo: to?.id, soldToName: to?.name, changedAt: t }));
      noteLine(id, to?.id, true);
      return null;
    },

    // Back to Buy now at the lowest price (or $1 if there was none), with 3 more days before it turns free again.
    undoFree: async (id) => {
      updateListing(id, (l, t) => ({
        ...l,
        format: "buy",
        bids: [],
        status: "active",
        startPrice: Math.max(1, lowestOf(l)),
        floor: Math.max(0, l.floor - 1),
        listedAt: t,
        endsAt: t + 3 * DAY,
        changedAt: undefined,
      }));
      return null;
    },

    remove: async (id) => {
      change((d) => ({ ...d, listings: d.listings.filter((l) => l.id !== id) }));
      return null;
    },

    placeBid: async (id, amount) => {
      const l = data?.listings.find((x) => x.id === id);
      const t = Date.now();
      if (!l || l.format !== "auction") return "This listing isn't an auction.";
      if (l.sellerId === ME) return "You can't bid on your own listing.";
      if (l.status !== "active" || l.endsAt <= t) return "This auction has ended.";
      if (!Number.isInteger(amount) || amount < minNextBid(l)) return `Bid at least $${minNextBid(l)}.`;
      if (amount > 9999) return "That's more than this market allows.";
      updateListing(id, (x) => ({ ...x, bids: [...x.bids, { amount, by: ME, name: "You", at: t }] }));
      return null;
    },

    openThread: async (listingId) => {
      const found = data?.threads.find((t) => t.listingId === listingId && t.role === "buying");
      if (found) return found.id;
      const l = data?.listings.find((x) => x.id === listingId);
      const id = uid("t");
      change((d) => ({ ...d, threads: [{ id, listingId, role: "buying", otherId: l?.sellerId ?? "", otherName: l?.sellerName ?? "Seller", messages: [], readAt: Date.now() }, ...d.threads] }));
      return id;
    },

    send: async (threadId, body) => {
      const text = body.trim().slice(0, 1000);
      if (!text) return null;
      const thread = data?.threads.find((t) => t.id === threadId);
      if (!thread) return "This conversation is gone.";
      const t = Date.now();
      change((d) => ({
        ...d,
        threads: d.threads.map((x) => (x.id === threadId ? { ...x, readAt: t, messages: [...x.messages, { id: uid("m"), from: "me", body: text, at: t }] } : x)),
      }));
      // Sample sellers answer your first message once, so the buyer side can be tried end to end.
      if (thread.role === "buying" && !thread.messages.some((m) => m.from === "them")) {
        const reply = replies[threadId.length % replies.length];
        timers.current.push(
          window.setTimeout(
            () =>
              change((d) => ({
                ...d,
                threads: d.threads.map((x) => (x.id === threadId ? { ...x, messages: [...x.messages, { id: uid("m"), from: "them", body: reply, at: Date.now() }] } : x)),
              })),
            2500,
          ),
        );
      }
      return null;
    },

    markRead: (threadId) =>
      change((d) => {
        const t = d.threads.find((x) => x.id === threadId);
        const last = t?.messages[t.messages.length - 1]?.at ?? 0;
        if (!t || t.readAt >= last) return d;
        return { ...d, threads: d.threads.map((x) => (x.id === threadId ? { ...x, readAt: Date.now() } : x)) };
      }),

    view: () => {},

    reset: () => {
      const t = Date.now();
      setNow(t);
      setJustListed(null);
      setData(seedMarket(t));
    },
  };

  return <MarketCtx.Provider value={store}>{children}</MarketCtx.Provider>;
}
