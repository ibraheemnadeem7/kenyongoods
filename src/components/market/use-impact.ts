"use client";

import { useMemo } from "react";

import { dorms } from "@/components/seller/new/draft";
import { impactOf, savedOf, type Impact } from "@/lib/market/impact";

import { useMarket } from "./market-store";
import { sampleImpactHistory } from "./sample-impact";

const dormNames = dorms.filter((d) => d !== "Other");

// The impact numbers for the impact page and the small impact card on the buying page. In sample mode it adds the
// made-up past move-outs (sample-impact.ts). Null until the market has loaded.
export function useImpact(): { impact: Impact | null; now: number | null; live: boolean } {
  const { now, listings, live } = useMarket();
  const impact = useMemo(() => {
    if (now === null) return null;
    const saved = savedOf(listings);
    return impactOf(live ? saved : [...saved, ...sampleImpactHistory(now)], dormNames);
  }, [now, listings, live]);
  return { impact, now, live };
}
