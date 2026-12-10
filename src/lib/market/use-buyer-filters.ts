"use client";

import { useEffect, useState } from "react";

import type { Category } from "@/lib/market/listings";
import { areas, bands, categoryNames, kinds, noFilters, sorts, type Area, type Filters, type Kind, type PriceBand, type SortKey } from "@/lib/market/filters";

const allCats = Object.keys(categoryNames) as Category[];

// The buying page's search, filters and sort, kept in the address (?q, type, cat, area, dorm, price, sort, subject,
// class) so a reload, Back or a shared link shows the same results (docs/feature-inventory.md 4.1).
// Old ?cat=free links open Type: Free. Subject and class only count when Books is the one category picked.
export function useBuyerFilters() {
  const [f, setF] = useState<Filters>(noFilters);
  const [sort, setSort] = useState<SortKey>("newest");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const list = (k: string) => (u.get(k) ?? "").split(",").filter(Boolean);
    const cats = list("cat").filter((c): c is Category => allCats.includes(c as Category));
    const type = u.get("type") ?? (u.get("cat") === "free" ? "free" : "all");
    const price = u.get("price") as PriceBand | null;
    const s = u.get("sort") as SortKey | null;
    const only = cats.length === 1 && cats[0] === "books";
    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of the address after mount */
    setF({
      query: u.get("q") ?? "",
      kind: kinds.some((k) => k.key === type) ? (type as Kind) : "all",
      cats,
      areas: list("area").filter((a): a is Area => areas.some((x) => x.key === a)),
      dorms: list("dorm"),
      price: price && bands.some((b) => b.key === price) ? price : "any",
      subject: only ? u.get("subject") : null,
      course: only && u.get("subject") ? u.get("class") : null,
    });
    if (s && sorts.some((x) => x.key === s)) setSort(s);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!ready) return;
    const u = new URLSearchParams();
    if (f.query.trim()) u.set("q", f.query.trim());
    if (f.kind !== "all") u.set("type", f.kind);
    if (f.cats.length) u.set("cat", f.cats.join(","));
    if (f.areas.length) u.set("area", f.areas.join(","));
    if (f.dorms.length) u.set("dorm", f.dorms.join(","));
    if (f.price !== "any") u.set("price", f.price);
    if (f.subject) u.set("subject", f.subject);
    if (f.course) u.set("class", f.course);
    if (sort !== "newest") u.set("sort", sort);
    const next = `${window.location.pathname}${u.size ? `?${u}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [ready, f, sort]);

  const set = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));
  // Changing the categories drops the book subject and class, which only apply to Books alone.
  const setCats = (cats: Category[]) => set({ cats, subject: null, course: null });
  // Everything back to the start except the search text.
  const reset = () => {
    setF((x) => ({ ...noFilters, query: x.query }));
    setSort("newest");
  };
  const filtered =
    !!f.query.trim() || f.kind !== "all" || f.cats.length > 0 || f.areas.length > 0 || f.dorms.length > 0 || f.price !== "any" || sort !== "newest";

  return { f, set, setCats, sort, setSort, reset, filtered, ready };
}
