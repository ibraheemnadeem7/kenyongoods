"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { DAY, currentPrice, type MarketListing } from "@/components/seller/seller-data";
import { sectionOf, type Section } from "@/components/v8/category-row";
import { applyFilters, categoryNames, kindOf, kinds, sortListings, type Kind, type SortKey } from "@/lib/market/filters";
import type { Category } from "@/lib/market/listings";
import { useBuyerFilters } from "@/lib/market/use-buyer-filters";

import { useV9Counts } from "./use-v9-counts";
import { V9Books } from "./v9-books";
import { V9BooksV2 } from "./v9-books-v2";
import { V9Card } from "./v9-card";
import { V9Countdown } from "./v9-countdown";
import { V9Frame } from "./v9-frame";
import { V9ListingModal } from "./v9-listing-modal";
import { V9PickupBox } from "./v9-pickup-box";
import { V9Shelf } from "./v9-shelf";
import { V9Sidebar } from "./v9-sidebar";
import { V9TopBar, type V9MobileCat } from "./v9-top-bar";
import { w } from "./v9-ui";

const PAGE = 24;
// "All items" (2026-12-09, was Dorm stuff; "All products" is cut off in the sidebar): every category, books included.
const allCats = Object.keys(categoryNames) as Category[];
const sortChips: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "dropping", label: "Ending soon" },
  { key: "price", label: "Lowest price" },
];
const showMore = `h-12 rounded-full border-2 border-(--w-brand) px-8 text-[16px] font-bold text-(--w-brand) hover:bg-(--w-tint) ${w.focus}`;

// The buying page (v9, docs/decisions.md 2026-11-28), laid out like Weee! with v8's contents. It opens on Books
// (2026-11-30): search, "Didn't find the book you're looking for?", Requested books, books for sale (v9-books.tsx).
// Dorm stuff shows the shelves (Free right now, Auctions ending soon with a countdown, Price drops, New today) and
// All listings, for everything but books. Any search, Free, Price drops, Ending soon or sort shows one grid with
// sort chips. Same filters and address (?q, cat, type, ...) as v8, plus ?view=deals and ?view=new. A card opens the
// listing as a pop-up in place (signed out: sign-in first, listings are for Kenyon students only).
// booksLayout "v2": the Books section uses the second layout (v9-books-v2.tsx, at /booksv2 to compare).
export function V9Home({ email, booksLayout = "v1" }: { email: string | null; booksLayout?: "v1" | "v2" }) {
  const { now, signedIn } = useMarket();
  const router = useRouter();
  const { f, set, sort, setSort, reset, filtered, ready } = useBuyerFilters();
  const [view, setView] = useState<"deals" | "new" | null>(null); // Price drops and New today: views v8 has no filter for
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const searchRef = useRef<HTMLInputElement>(null);
  const t = now ?? 0;

  // Pickup applies everywhere, shelves included. Books have no dorm, so a pickup area leaves them out (v8 rule).
  const { listings, books, pool, sections } = useV9Counts(f.areas, f.dorms);
  // Every category picked is "All items", shown in the Dorm stuff spot (2026-12-09).
  const everything = f.cats.length === allCats.length && f.kind === "all";
  const section = sectionOf(f) ?? (everything ? "dorm" : null);
  const pickup = f.areas.length === 1 && !f.dorms.length ? f.areas[0] : null;
  // Pickup alone doesn't leave the home view; everything else v8 counts as a filter does, plus the two views.
  const results = view !== null || (filtered && !!(f.query.trim() || f.cats.length || f.kind !== "all" || f.price !== "any" || sort !== "newest"));

  // ?view=deals|new: read once, then kept in the address next to the filters.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("view");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address after mount
    if (v === "deals" || v === "new") setView(v);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const u = new URL(window.location.href);
    if (view) u.searchParams.set("view", view);
    else u.searchParams.delete("view");
    const next = `${u.pathname}${u.search}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [ready, view, f, sort]);

  const go = useCallback(
    (p: { cats?: MarketListing["category"][]; kind?: Kind; sort?: SortKey; view?: "deals" | "new" }) => {
      set({ query: "", cats: p.cats ?? [], kind: p.kind ?? "all", price: "any", subject: null, course: null });
      setSort(p.sort ?? "newest");
      setView(p.view ?? null);
      setLimit(PAGE);
      window.scrollTo({ top: 0 });
    },
    [set, setSort],
  );
  const home = () => go({});
  const pick = (s: Section | null) =>
    s === "dorm" ? go({ cats: allCats }) : s === "books" ? go({ cats: ["books"] }) : s === "free" ? go({ kind: "free" }) : home();

  const openListing = useCallback(
    (id: string) => {
      if (!signedIn && process.env.NODE_ENV !== "development") router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
      else setOpen(id);
    },
    [signedIn, router],
  );

  const offOf = useCallback((l: MarketListing) => (l.startPrice > 0 ? (l.startPrice - currentPrice(l, t)) / l.startPrice : 0), [t]);
  const isDrop = useCallback((l: MarketListing) => kindOf(l) === "buy" && offOf(l) > 0, [offOf]);

  // v8's home shelves plus Price drops; "More" opens each one as results.
  const dorm = useMemo(() => (everything ? pool : pool.filter((l) => l.category !== "books")), [pool, everything]);
  const shelves = useMemo(() => {
    if (now === null) return [];
    const pool = dorm;
    const auctions = pool.filter((l) => kindOf(l) === "auction").sort((a, b) => a.endsAt - b.endsAt);
    return [
      {
        id: "free",
        title: "Free right now",
        extra: null,
        items: pool.filter((l) => l.status === "free").sort((a, b) => b.listedAt - a.listedAt),
        more: () => go({ kind: "free" }),
      },
      {
        id: "auctions",
        title: "Auctions ending soon",
        extra: auctions[0] ? <V9Countdown to={auctions[0].endsAt} label="Next ends in" /> : null,
        items: auctions,
        more: () => go({ kind: "auction", sort: "dropping" }),
      },
      {
        id: "drops",
        title: "Price drops",
        extra: null,
        items: pool.filter((l) => isDrop(l) && l.category !== "books").sort((a, b) => offOf(b) - offOf(a)),
        more: () => go({ view: "deals" }),
      },
      {
        id: "new",
        title: "New today",
        extra: null,
        items: pool.filter((l) => now - l.listedAt < DAY).sort((a, b) => b.listedAt - a.listedAt),
        more: () => go({ view: "new" }),
      },
    ].filter((s) => s.items.length);
  }, [dorm, now, go, isDrop, offOf]);

  const shown = useMemo(() => {
    if (now === null) return [];
    let list = applyFilters(listings, f, t);
    if (view === "deals") list = list.filter(isDrop);
    if (view === "new") list = list.filter((l) => now - l.listedAt < DAY);
    if (view === "deals" && sort === "newest") return [...list].sort((a, b) => offOf(b) - offOf(a));
    return sortListings(list, sort, t);
  }, [listings, f, t, now, sort, view, isDrop, offOf]);
  const allSorted = useMemo(() => (now === null ? [] : sortListings(dorm, "newest", t)), [dorm, now, t]);
  const booksView = section === "books" && !f.query.trim() && !view;
  // Dorm stuff with nothing else picked shows the shelves (Free right now, Auctions, Price drops, New today, All).
  const dormHome = section === "dorm" && !f.query.trim() && !view && f.kind === "all" && f.price === "any" && sort === "newest";
  // The site opens on Books (2026-11-30): with nothing picked, Books is the page and the picked section.
  const current: Section | null = results ? section : "books";

  const title = f.query.trim()
    ? `Results for “${f.query.trim()}”`
    : view === "deals"
      ? "Price drops"
      : view === "new"
        ? "New today"
        : section === "dorm"
          ? everything
            ? "All items"
            : "Dorm stuff"
          : section === "free"
            ? "Free"
            : f.cats.length === 1
              ? categoryNames[f.cats[0]]
              : f.kind === "auction"
                ? "Auctions"
                : sort === "dropping"
                  ? "Ending soon"
                  : "All listings";

  const card = (item: MarketListing, i: number, sizes?: string, oneLine = false) => (
    <V9Card key={item.id} item={item} now={t} onOpen={openListing} sizes={sizes} priority={i < 5} oneLine={oneLine} />
  );

  const mobileCats: V9MobileCat[] = [
    { key: "dorm", label: "All items", icon: "furniture", on: current === "dorm", onPick: () => pick(current === "dorm" ? null : "dorm") },
    { key: "books", label: "Books", icon: "books", on: current === "books", onPick: () => pick(current === "books" ? null : "books") },
    { key: "free", label: "Free", icon: "free", on: current === "free", onPick: () => pick(current === "free" ? null : "free") },
  ];

  const skeleton = (
    <div className={`mt-6 ${w.grid}`} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i}>
          <div className="aspect-square animate-pulse rounded-2xl bg-(--w-tile)" />
          <div className="mt-3 h-5 w-1/3 rounded-full bg-(--w-tile)" />
          <div className="mt-2 h-4 w-3/4 rounded-full bg-(--w-tile)" />
        </div>
      ))}
    </div>
  );

  const grid = (list: MarketListing[]) => (
    <>
      <div className={`mt-6 ${w.grid}`}>{list.slice(0, limit).map((item, i) => card(item, i))}</div>
      {list.length > limit ? (
        <div className="mt-10 flex justify-center">
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className={showMore}>
            Show more
          </button>
        </div>
      ) : null}
    </>
  );

  return (
    <V9Frame
      email={email}
      sidebar={
        <V9Sidebar
          pickup={pickup}
          onPickup={(a) => set({ areas: a ? [a] : [], dorms: [] })}
          onSearch={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            searchRef.current?.focus();
          }}
          picked={view ? null : current}
          onPick={pick}
          counts={{ ...sections, dorm: sections.dorm + sections.books }}
          onHome={home}
        />
      }
      topBar={
        <V9TopBar
          email={email}
          query={f.query}
          onQuery={(q) => {
            set({ query: q });
            setLimit(PAGE);
          }}
          searchRef={searchRef}
          pickup={<V9PickupBox picked={pickup} onPick={(a) => set({ areas: a ? [a] : [], dorms: [] })} />}
          mobileCats={mobileCats}
          onHome={home}
        />
      }
    >
      <div className="pt-6">
        {now === null ? (
          skeleton
        ) : !results || booksView ? (
          booksLayout === "v2" ? (
            <V9BooksV2 books={books.filter((b) => b.status !== "sold")} card={card} now={t} />
          ) : (
            <V9Books books={books.filter((b) => b.status !== "sold")} card={card} now={t} />
          )
        ) : dormHome ? (
          <div className="flex flex-col gap-9">
            <h1 className="-mb-3 text-[28px] font-semibold tracking-[-0.02em] sm:text-[32px]">{everything ? "All items" : "Dorm stuff"}</h1>
            {shelves.map((s) => (
              <V9Shelf key={s.id} id={s.id} title={s.title} extra={s.extra} onMore={s.more}>
                {s.items.slice(0, 14).map((item, i) => (
                  <div key={item.id} className="snap-start">
                    {card(item, i, "(min-width: 1536px) 15vw, (min-width: 1280px) 17vw, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 44vw", true)}
                  </div>
                ))}
              </V9Shelf>
            ))}
            <section aria-labelledby="v9-all-h" className="scroll-mt-28">
              <h2 id="v9-all-h" className={w.h2}>
                All listings
              </h2>
              {grid(allSorted)}
            </section>
          </div>
        ) : (
          <section aria-labelledby="v9-results-h">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 id="v9-results-h" className="text-[28px] font-semibold tracking-[-0.02em] sm:text-[32px]">
                {title}{" "}
                <span className="text-[18px] font-semibold text-(--w-muted)" aria-live="polite">
                  {now === null ? "" : `${shown.length} item${shown.length === 1 ? "" : "s"}`}
                </span>
              </h1>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setView(null);
                }}
                className={`h-10 rounded-full px-3 text-[15px] font-semibold text-(--w-link) hover:bg-(--w-tint) ${w.focus}`}
              >
                Clear all
              </button>
            </div>

            {section === "free" ? null : (
              <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
                {sortChips.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={sort === s.key}
                    onClick={() => setSort(s.key)}
                    className={`${w.chip} ${sort === s.key ? w.chipOn : w.chipOff}`}
                  >
                    {view === "deals" && s.key === "newest" ? "Biggest drop" : s.label}
                  </button>
                ))}
                <span className="mx-1 w-px shrink-0 self-stretch bg-(--w-line)" aria-hidden="true" />
                {kinds
                  .filter((k) => k.key !== "free")
                  .map((k) => (
                    <button
                      key={k.key}
                      type="button"
                      aria-pressed={f.kind === k.key}
                      onClick={() => set({ kind: k.key })}
                      className={`${w.chip} ${f.kind === k.key ? w.chipOn : w.chipOff}`}
                    >
                      {k.label}
                    </button>
                  ))}
              </div>
            )}

            {now === null ? (
              skeleton
            ) : shown.length ? (
              grid(shown)
            ) : (
              <div className="mt-6 rounded-3xl bg-(--w-tile) px-6 py-16 text-center">
                <p className="text-[20px] font-bold">Nothing here right now</p>
                <p className="mt-1 text-[15px] text-(--w-muted)">Try another search, or check back tomorrow.</p>
                <button
                  type="button"
                  onClick={home}
                  className={`mt-5 inline-flex h-11 items-center rounded-full bg-(--w-brand) px-5 font-bold text-white ${w.focus}`}
                >
                  See everything
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      {open ? <V9ListingModal id={open} onClose={() => setOpen(null)} /> : null}
    </V9Frame>
  );
}
