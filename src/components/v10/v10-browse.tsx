"use client";

import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { useMarket } from "@/components/market/market-store";
import { DAY, currentPrice, type MarketListing } from "@/components/seller/seller-data";
import { sectionOf } from "@/components/v8/category-row";
import { useV9Counts } from "@/components/v9/use-v9-counts";
import { applyFilters, categoryNames, kindOf, kinds, sortListings, type SortKey } from "@/lib/market/filters";
import { useBuyerFilters } from "@/lib/market/use-buyer-filters";

import { useV10Base } from "./use-v10-base";
import { V10Card } from "./v10-card";
import { V10ListingModal } from "./v10-listing-modal";
import { v } from "./v10-ui";
import { V10Countdown } from "./v10-countdown";

const PAGE = 24;
const sortTabs: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "dropping", label: "Ending soon" },
  { key: "price", label: "Lowest price" },
];
const gridWide = "grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5";
// The main site is 1024px wide like OLX's (1280px on screens 1440px and wider), so four cards a row (five when wide).
const gridNarrow = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 min-[90rem]:grid-cols-5";

// /v2/browse in the v10 look: everything that isn't the Books page, with the same address as the original home
// (?q, cat, type, area, dorm, price, sort, view). All products (no filters: everything, books included) and Dorm
// stuff with nothing else picked show rows (Free right now,
// Auctions ending soon, Price drops, New today) and then All listings; anything else (a search, Free, a sort, a type)
// shows one grid with sort and type tabs. Books alone goes to the Books page (/v2). Cards open the listing pop-up.
export function V10Browse() {
  const base = useV10Base();
  const grid = base === "" ? gridNarrow : gridWide;
  const { now, signedIn } = useMarket();
  const router = useRouter();
  const { f, set, sort, setSort, reset, ready } = useBuyerFilters();
  const [view, setView] = useState<"deals" | "new" | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const t = now ?? 0;
  const { listings, pool } = useV9Counts(f.areas, f.dorms);
  const section = sectionOf(f);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("view");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address after mount
    if (p === "deals" || p === "new") setView(p);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const u = new URL(window.location.href);
    if (view) u.searchParams.set("view", view);
    else u.searchParams.delete("view");
    const next = `${u.pathname}${u.search}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [ready, view, f, sort]);

  // Books alone, with no search, is the Books page.
  const booksOnly = ready && section === "books" && !f.query.trim() && !view;
  useEffect(() => {
    if (booksOnly) router.replace(base || "/");
  }, [booksOnly, router, base]);

  const openListing = useCallback(
    (id: string) => {
      if (!signedIn && process.env.NODE_ENV !== "development") router.push(`/login?next=${encodeURIComponent(`${base}/listings/${id}`)}`);
      else setOpen(id);
    },
    [signedIn, router, base],
  );

  const offOf = useCallback((l: MarketListing) => (l.startPrice > 0 ? (l.startPrice - currentPrice(l, t)) / l.startPrice : 0), [t]);
  const isDrop = useCallback((l: MarketListing) => kindOf(l) === "buy" && offOf(l) > 0, [offOf]);
  // "All products" (no filters at all, 2026-12-09) shows everything, books included; Dorm stuff leaves books out.
  const allHome =
    !f.cats.length && !f.areas.length && !f.dorms.length && !f.query.trim() && !view && f.kind === "all" && f.price === "any" && sort === "newest";
  const dorm = useMemo(() => (allHome ? pool : pool.filter((l) => l.category !== "books")), [pool, allHome]);

  const show = (p: { kind?: "auction" | "free"; sort?: SortKey; view?: "deals" | "new" }) => {
    set({ query: "", kind: p.kind ?? "all", price: "any", subject: null, course: null });
    setSort(p.sort ?? "newest");
    setView(p.view ?? null);
    setLimit(PAGE);
    window.scrollTo({ top: 0 });
  };

  const shelves = useMemo(() => {
    if (now === null) return [];
    const auctions = dorm.filter((l) => kindOf(l) === "auction").sort((a, b) => a.endsAt - b.endsAt);
    return [
      {
        id: "free",
        title: "Free right now",
        extra: null as ReactNode,
        items: dorm.filter((l) => l.status === "free").sort((a, b) => b.listedAt - a.listedAt),
        kind: "free" as const,
      },
      {
        id: "auctions",
        title: "Auctions ending soon",
        extra: auctions[0] ? <V10Countdown to={auctions[0].endsAt} label="next ends in" /> : null,
        items: auctions,
        kind: "auction" as const,
        sort: "dropping" as SortKey,
      },
      { id: "drops", title: "Price drops", extra: null, items: dorm.filter(isDrop).sort((a, b) => offOf(b) - offOf(a)), view: "deals" as const },
      {
        id: "new",
        title: "New today",
        extra: null,
        items: dorm.filter((l) => now - l.listedAt < DAY).sort((a, b) => b.listedAt - a.listedAt),
        view: "new" as const,
      },
    ].filter((s) => s.items.length);
  }, [dorm, now, isDrop, offOf]);

  const shown = useMemo(() => {
    if (now === null) return [];
    let list = applyFilters(listings, f, t);
    if (view === "deals") list = list.filter(isDrop);
    if (view === "new") list = list.filter((l) => now - l.listedAt < DAY);
    if (view === "deals" && sort === "newest") return [...list].sort((a, b) => offOf(b) - offOf(a));
    return sortListings(list, sort, t);
  }, [listings, f, t, now, sort, view, isDrop, offOf]);
  const all = useMemo(() => (now === null ? [] : sortListings(dorm, "newest", t)), [dorm, now, t]);

  const dormHome = allHome || (section === "dorm" && !f.query.trim() && !view && f.kind === "all" && f.price === "any" && sort === "newest");
  const title = f.query.trim()
    ? `Results for “${f.query.trim()}”`
    : view === "deals"
      ? "Price drops"
      : view === "new"
        ? "New today"
        : section === "dorm"
          ? "Dorm stuff"
          : section === "free"
            ? "Free"
            : f.cats.length === 1
              ? categoryNames[f.cats[0]]
              : f.kind === "auction"
                ? "Auctions"
                : sort === "dropping"
                  ? "Ending soon"
                  : "All listings";

  const tab = (label: string, on: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-7 shrink-0 rounded-md px-3 text-[0.8125rem] font-medium transition-colors ${on ? "bg-white text-zinc-900 shadow-xs" : "text-zinc-600 hover:text-zinc-900"} ${v.focus}`}
    >
      {label}
    </button>
  );

  const skeleton = (
    <div className={`mt-4 ${grid}`} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-zinc-200">
          <div className="aspect-[4/3] animate-pulse bg-zinc-100" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-3/4 rounded bg-zinc-100" />
            <div className="h-3 w-1/3 rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );

  const cards = (list: MarketListing[]) => (
    <>
      <div className={`mt-4 ${grid}`}>
        {list.slice(0, limit).map((item, i) => (
          <V10Card key={item.id} item={item} now={t} onOpen={openListing} priority={i < 5} />
        ))}
      </div>
      {list.length > limit ? (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className={`${v.btn} ${v.outline} ${v.md}`}>
            Show more
          </button>
        </div>
      ) : null}
    </>
  );

  if (now === null || !ready || booksOnly) return skeleton;

  return (
    <>
      {dormHome ? (
        <div className="flex flex-col gap-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{allHome ? "All products" : "Dorm stuff"}</h1>
            {allHome ? null : <p className="mt-1 text-sm text-zinc-500">Furniture, kitchen things, electronics and more from students moving out.</p>}
          </div>
          {shelves.map((s) => (
            <section key={s.id} aria-labelledby={`v10-shelf-${s.id}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 id={`v10-shelf-${s.id}`} className="flex flex-wrap items-baseline gap-2 text-base font-semibold">
                  {s.title}
                  {s.extra ? <span className="[&>span]:text-[0.8125rem] [&>span]:font-medium">{s.extra}</span> : null}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    show({ kind: "kind" in s ? s.kind : undefined, sort: "sort" in s ? s.sort : undefined, view: "view" in s ? s.view : undefined })
                  }
                  className={`${v.btn} ${v.ghost} h-8 px-2.5 text-[0.8125rem] text-zinc-600`}
                >
                  See all
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="no-scrollbar -mx-1 mt-3 flex snap-x gap-4 overflow-x-auto px-1 pb-1">
                {s.items.slice(0, 14).map((item, i) => (
                  <div key={item.id} className="w-40 shrink-0 snap-start sm:w-48">
                    <V10Card item={item} now={t} onOpen={openListing} priority={i < 4} />
                  </div>
                ))}
              </div>
            </section>
          ))}
          <section aria-labelledby="v10-all-h">
            <h2 id="v10-all-h" className="text-base font-semibold">
              All listings <span className="font-normal text-zinc-500">{all.length}</span>
            </h2>
            {cards(all)}
          </section>
        </div>
      ) : (
        <section aria-labelledby="v10-results-h">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h1 id="v10-results-h" className="text-2xl font-semibold tracking-tight">
              {title}{" "}
              <span className="text-base font-normal text-zinc-500" aria-live="polite">
                {shown.length} item{shown.length === 1 ? "" : "s"}
              </span>
            </h1>
            <button
              type="button"
              onClick={() => {
                reset();
                setView(null);
              }}
              className={`${v.btn} ${v.ghost} ${v.sm} text-zinc-600`}
            >
              Clear all
            </button>
          </div>

          {section === "free" ? null : (
            <div className="mt-4 flex flex-wrap gap-2">
              <div role="group" aria-label="Sort" className="no-scrollbar flex h-9 max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-zinc-100 p-1">
                {sortTabs.map((s) => tab(view === "deals" && s.key === "newest" ? "Biggest drop" : s.label, sort === s.key, () => setSort(s.key)))}
              </div>
              <div role="group" aria-label="Type" className="no-scrollbar flex h-9 max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-zinc-100 p-1">
                {kinds.filter((k) => k.key !== "free").map((k) => tab(k.label, f.kind === k.key, () => set({ kind: k.key })))}
              </div>
            </div>
          )}

          {shown.length ? (
            cards(shown)
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
              <p className="text-sm font-medium">Nothing here right now</p>
              <p className="mt-1 text-sm text-zinc-500">Try another search, or check back tomorrow.</p>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setView(null);
                  set({ query: "" });
                }}
                className={`${v.btn} ${v.outline} ${v.md} mt-4`}
              >
                See everything
              </button>
            </div>
          )}
        </section>
      )}

      {open ? <V10ListingModal id={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
