"use client";

import { useContext, type ReactNode } from "react";

import { liveData } from "@/lib/supabase/config";

import { LiveMarketProvider } from "./live-market-store";
import { MarketCtx } from "./market-context";
import { SampleMarketProvider } from "./sample-market-store";

export type { Buyer, ListingInput, Store } from "./market-context";

// The marketplace every page reads (see market-context.ts): Supabase when the app has its keys (and isn't in
// `npm run dev:sample` demo mode), otherwise the
// sample data saved in this browser.
export function MarketStoreProvider({ children }: { children: ReactNode }) {
  return liveData ? <LiveMarketProvider>{children}</LiveMarketProvider> : <SampleMarketProvider>{children}</SampleMarketProvider>;
}

export function useMarket() {
  const s = useContext(MarketCtx);
  if (!s) throw new Error("useMarket must be used inside MarketStoreProvider");
  return s;
}
