"use client";

import { useMemo } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { applyFilters, noFilters, type Area } from "@/lib/market/filters";

const NONE: never[] = [];

// What a buyer can see (for sale or free, not from someone you blocked), the books among it, and the part near
// the picked pickup areas or dorms (books have no dorm, so a pickup filter leaves them out).
export function useV9Counts(pickAreas: Area[] = NONE, pickDorms: string[] = NONE) {
  const { now, listings: all } = useMarket();
  const { blocked } = useProfiles();
  const t = now ?? 0;

  return useMemo(() => {
    const listings = all.filter((l) => (l.status === "active" || l.status === "free") && !blocked.includes(sellerIdOf(l)));
    const books = listings.filter((l) => l.category === "books");
    const pool = applyFilters(listings, { ...noFilters, areas: pickAreas, dorms: pickDorms }, t);
    // How many things each sidebar section holds (with the pickup filter, except Books).
    const sections = { dorm: pool.filter((l) => l.category !== "books").length, books: books.length, free: pool.filter((l) => l.status === "free").length };
    return { listings, books, pool, sections };
  }, [all, blocked, pickAreas, pickDorms, t]);
}
