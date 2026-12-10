"use client";

import { createContext } from "react";

import type { MarketListing } from "../seller/seller-data";
import type { Suggestion } from "../seller/new/ai-fill";
import type { Thread } from "./thread-types";

// What every page sees of the marketplace: everyone's listings, bids and your message threads.
// Two versions fill it in: the Supabase one (live-market-store.tsx) whenever the app has its Supabase keys, and the
// browser-only sample one (sample-market-store.tsx) when it doesn't (a fresh checkout with no .env.local).

// What the listing form hands over; the store fills in the rest. `aiRaw` is the model's suggestion, saved next to the
// seller's final version (docs/mvp.md 4.1).
export type ListingInput = Pick<
  MarketListing,
  "title" | "category" | "condition" | "where" | "description" | "photos" | "format" | "startPrice" | "floor" | "curve" | "afterEnd"
> & { aiRaw?: Suggestion | null };

// Someone you sold to: their person id and the name shown.
export type Buyer = { id: string; name: string };

// Actions that can be refused (by the database's rules, or a dropped connection) resolve to an error to show, or null.
export type Result = Promise<string | null>;

export type Store = {
  live: boolean; // true: Supabase. false: sample data saved in this browser
  signedIn: boolean;
  now: number | null; // null on the server and until the first load, so pages show their loading state
  listings: MarketListing[]; // with `messages` counted from the threads
  threads: Thread[];
  unread: number; // messages you haven't read, across all threads
  justListed: string | null;
  clearJustListed: () => void;
  add: (l: ListingInput, days: number) => Result;
  edit: (id: string, l: ListingInput, schedule: { restart: boolean; days: number | null }) => Result; // days: null keeps the end date
  markSold: (id: string, buyer?: Buyer) => Result; // buyer: who bought it (someone from the threads), so both sides can rate
  giveAway: (id: string, to?: Buyer) => Result; // a free item was picked up: sold for $0
  undoFree: (id: string) => Result;
  remove: (id: string) => Result;
  placeBid: (id: string, amount: number) => Result;
  openThread: (listingId: string) => Promise<string | null>; // your thread with this listing's seller (made if needed)
  send: (threadId: string, body: string) => Result;
  markRead: (threadId: string) => void;
  view: (listingId: string) => void; // a buyer opened the listing page (counts the view, logs listing_viewed)
  reset: () => void;
};

export const MarketCtx = createContext<Store | null>(null);
