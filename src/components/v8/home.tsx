"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { DAY, currentPrice, type MarketListing } from "@/components/seller/seller-data";
import { classOptions, subjectName } from "@/lib/market/book-subjects";
import {
  applyFilters,
  areas,
  bandOf,
  bands,
  booksOnly,
  categoryNames,
  kindOf,
  kinds,
  sortListings,
  sorts,
  type Area,
  type Kind,
  type PriceBand,
  type SortKey,
} from "@/lib/market/filters";
import { useBuyerFilters } from "@/lib/market/use-buyer-filters";

import { CardSkeleton } from "./card-skeleton";
import { Carousel } from "./carousel";
import { CategoryRow, dormCats, sectionOf, type Section } from "./category-row";
import { ChipMenu } from "./chip-menu";
import { EmptyState } from "./empty-state";
import { Footer } from "./footer";
import { Header } from "./header";
import { BooksBrowser } from "./books-browser";
import { ImpactCard } from "./impact-card";
import { ListingCard } from "./listing-card";
import { PickupMenu, type PickupCounts } from "./pickup-menu";
import { SearchBox } from "./search-box";
import { SparseResults } from "./sparse-results";

const PAGE = 24;
const listOf = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const grid = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";
const secondary =
  "inline-flex h-11 items-center rounded-full bg-km-fill px-4 text-[16px] font-medium text-km-ink outline-none transition-colors hover:bg-km-fill-strong focus-visible:outline-2 focus-visible:outline-km-ink sm:h-10";

// v8 buying page (docs/feature-inventory.md 4.1, docs/theme-spec-v8.md section 6). Unfiltered: hero, carousels
// and All listings. Any search, category, filter or sort: "N results" with Reset and one grid.
export function V8Home({ email }: { email: string | null }) {
  const { now, listings: all, live } = useMarket();
  const { blocked } = useProfiles();
  const { f, set, sort, setSort, reset, filtered } = useBuyerFilters();
  const [limit, setLimit] = useState(PAGE);

  // What buyers can see: for sale or free, from anyone you haven't blocked.
  const listings = useMemo(() => all.filter((l) => (l.status === "active" || l.status === "free") && !blocked.includes(sellerIdOf(l))), [all, blocked]);
  const books = useMemo(() => listings.filter((l) => l.category === "books"), [listings]);
  const t = now ?? 0;

  // Each filter's counts leave that filter itself out, so they say what picking it would show.
  const counts = useMemo(() => {
    const byKind = applyFilters(listings, f, t, "kind");
    const byDorm = applyFilters(listings, f, t, "dorms").filter((l) => l.category !== "books");
    const byPrice = applyFilters(listings, f, t, "price");
    const dormCounts = new Map<string, number>();
    for (const l of byDorm) dormCounts.set(l.where, (dormCounts.get(l.where) ?? 0) + 1);
    for (const d of f.dorms) if (!dormCounts.has(d)) dormCounts.set(d, 0);
    return {
      kind: Object.fromEntries(kinds.map((k) => [k.key, k.key === "all" ? byKind.length : byKind.filter((l) => kindOf(l) === k.key).length])) as Record<Kind, number>,
      pickup: {
        areas: Object.fromEntries(areas.map((a) => [a.key, byDorm.filter((l) => a.dorms.includes(l.where)).length])) as Record<Area, number>,
        dorms: [...dormCounts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
      } satisfies PickupCounts,
      sections: {
        dorm: applyFilters(listings, { ...f, cats: dormCats, kind: f.kind === "free" ? "all" : f.kind }, t, "cats").filter((l) => l.category !== "books").length,
        books: applyFilters(listings, { ...f, cats: ["books"], kind: f.kind === "free" ? "all" : f.kind }, t, "cats").filter((l) => l.category === "books").length,
        free: applyFilters(listings, { ...f, cats: [], kind: "free" }, t, "kind").filter((l) => kindOf(l) === "free").length,
      } as Record<Section, number>,
      price: Object.fromEntries(bands.map((b) => [b.key, b.key === "any" ? byPrice.length : byPrice.filter((l) => bandOf(currentPrice(l, t)) === b.key).length])) as Record<PriceBand, number>,
    };
  }, [listings, f, t]);

  const shown = now === null ? [] : sortListings(applyFilters(listings, f, t), sort, t);
  const onlyBooks = booksOnly(f);
  const classes = f.subject ? classOptions(books, f.subject) : [];

  const section = sectionOf(f);
  const pickSection = (s: Section | null) => {
    const kind = f.kind === "free" ? "all" : f.kind;
    if (s === "dorm") set({ cats: dormCats, kind, subject: null, course: null });
    else if (s === "books") {
      // Books has only Subject and Class, so nothing hidden keeps filtering (2026-11-07).
      set({ cats: ["books"], kind: "all", price: "any", subject: null, course: null });
      setSort("newest");
    }
    else if (s === "free") {
      // Everything in Free costs $0, so Sort, Type and Price don't apply (2026-11-07).
      set({ cats: [], kind: "free", price: "any", subject: null, course: null });
      setSort("newest");
    }
    else set({ cats: [], kind, subject: null, course: null });
  };

  const card = (item: MarketListing, i: number, sizes?: string) => (
    <ListingCard
      key={item.id}
      item={item}
      now={t}
      hideCourse={!!f.course}
      priority={i < 4}
      sizes={sizes}
    />
  );

  // Home sections. Each one is an existing filter or sort; "See all" switches to it. ("Dropping tonight" was
  // removed 2026-11-08 at the user's request; the "Ending soonest" sort still exists.)
  const rows = useMemo(() => {
    if (now === null) return [];
    return [
      { id: "free", title: "Free right now", items: listings.filter((l) => l.status === "free").sort((a, b) => b.listedAt - a.listedAt), seeAll: () => set({ kind: "free" }) },
      {
        id: "auctions",
        title: "Auctions ending soon",
        items: listings.filter((l) => kindOf(l) === "auction").sort((a, b) => a.endsAt - b.endsAt),
        seeAll: () => {
          set({ kind: "auction" });
          setSort("dropping");
        },
      },
      {
        id: "new",
        title: "New today",
        items: listings.filter((l) => now - l.listedAt < DAY).sort((a, b) => b.listedAt - a.listedAt),
        seeAll: () => document.getElementById("all-h")?.scrollIntoView({ behavior: "smooth" }),
      },
    ].filter((r) => r.items.length);
  }, [listings, now, set, setSort]);

  const catNames = f.cats.map((c) => categoryNames[c]);
  const title = f.query.trim()
    ? `Results for “${f.query.trim()}”`
    : onlyBooks && f.course
      ? `${f.course} books`
      : onlyBooks && f.subject
        ? `${subjectName(f.subject)} books`
        : section === "dorm"
          ? "Dorm stuff"
          : catNames.length
            ? listOf(catNames)
          : f.kind === "free"
            ? "Free"
            : f.kind === "auction"
              ? "Auctions"
              : "";
  const anyFilter = f.kind !== "all" || f.cats.length > 0 || f.areas.length > 0 || f.dorms.length > 0 || f.price !== "any" || sort !== "newest";
  const top = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="flex min-h-screen flex-col bg-white font-km text-km-ink antialiased [&_button]:font-[inherit] [&_input]:font-[inherit]">
      <Header
        email={email}
        active="buy"
        pickup={<PickupMenu picked={f.areas} dorms={f.dorms} counts={counts.pickup} onAreas={(a) => set({ areas: a })} onDorms={(d) => set({ dorms: d })} />}
        search={<SearchBox query={f.query} onQuery={(query) => set({ query })} />}
      />

      <main className="mx-auto w-full max-w-[1920px] flex-1 px-4 pb-24 pt-5 sm:px-10 sm:pt-6">
        {/* Sections and filters on the left, the impact banner on the right reaching down to the bottom of the
            filters. The left column has a fixed width and the banner a fixed height, so the banner stays put when
            the section changes (Books has one chip, Free none). Below 1024px: sections, banner, filters. */}
        <div className="grid grid-cols-1 gap-y-4 lg:grid-cols-[300px_minmax(0,1fr)] lg:content-start lg:gap-x-8">
          <div className="lg:col-start-1 lg:row-start-1">
            <CategoryRow picked={section} counts={counts.sections} onPick={pickSection} />
          </div>
          <ImpactCard />
        <div className="flex flex-wrap gap-2 lg:col-start-1 lg:row-start-2">
          {onlyBooks || section === "free" ? null : (
            <>
            <ChipMenu name="Sort" options={sorts} value={sort} defaultKey="newest" onChange={(k) => setSort(k as SortKey)} />
            <ChipMenu name="Type" options={kinds.map((k) => ({ ...k, count: counts.kind[k.key] }))} value={f.kind} defaultKey="all" onChange={(k) => set({ kind: k as Kind })} />
            <ChipMenu name="Price" options={bands.map((b) => ({ ...b, count: counts.price[b.key] }))} value={f.price} defaultKey="any" onChange={(k) => set({ price: k as PriceBand })} />
            </>
          )}
          {/* Books: the Subject and Class chips were replaced by "Your Spring 2027 classes" below (prototype, 2026-11-09) */}
        </div>
        </div>

        {!filtered ? (
          <>
            {now === null ? (
              <div className={`mt-12 ${grid}`}>
                {Array.from({ length: 8 }, (_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : listings.length === 0 ? (
              <EmptyState
                title="Nothing for sale yet"
                action={
                  <Link href="/login?next=/sell/new" className={secondary}>
                    List the first thing
                  </Link>
                }
              />
            ) : (
              <>
                <div className="mt-12 flex flex-col gap-12">
                  {rows.map((r) => (
                    <Carousel
                      key={r.id}
                      id={r.id}
                      title={r.title}
                      onSeeAll={() => {
                        r.seeAll();
                        if (r.id !== "new") top();
                      }}
                    >
                      {r.items.slice(0, 12).map((item, i) => (
                        <div key={item.id} className="snap-start">
                          {card(item, i, "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 62vw")}
                        </div>
                      ))}
                    </Carousel>
                  ))}
                </div>
                <section aria-labelledby="all-h" className="mt-12 scroll-mt-24">
                  <h2 id="all-h" className="font-km-display text-[22px] font-bold leading-7 tracking-[-0.01em] sm:text-[24px]">
                    All listings
                  </h2>
                  <div className={`mt-4 ${grid}`}>{shown.slice(0, limit).map((item, i) => card(item, i))}</div>
                  {shown.length > limit ? (
                    <div className="mt-10 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setLimit((n) => n + PAGE)}
                        className="h-11 rounded-full bg-km-button px-6 text-[16px] font-medium text-white outline-none transition-colors hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:h-10"
                      >
                        Show more
                      </button>
                    </div>
                  ) : null}
                </section>
              </>
            )}
          </>
        ) : onlyBooks && !f.query.trim() ? (
          <BooksBrowser
            books={books.filter((b) => b.status !== "sold")}
            subject={f.subject}
            course={f.course}
            onPick={(subject, course) => {
              set({ subject, course });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            card={card}
            showSample={!live}
          />
        ) : (
          <section aria-labelledby="results-h" className="mt-8">
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                {title ? (
                  <h1 id="results-h" className="truncate font-km-display text-[28px] font-bold leading-9 tracking-[-0.02em] sm:text-[32px]">
                    {title}
                  </h1>
                ) : (
                  <h1 id="results-h" className="sr-only">
                    Listings
                  </h1>
                )}
                <p className="text-[20px] font-medium leading-7" aria-live="polite">
                  {now === null ? " " : `${shown.length} result${shown.length === 1 ? "" : "s"}`}
                </p>
              </div>
              {anyFilter ? (
                <button
                  type="button"
                  onClick={reset}
                  className="h-11 shrink-0 rounded-full px-2 text-[16px] font-medium text-km-ink underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-km-ink sm:h-9"
                >
                  Reset
                </button>
              ) : null}
            </div>

            
            {now === null ? (
              <div className={`mt-6 ${grid}`}>
                {Array.from({ length: 8 }, (_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : shown.length ? (
              <>
                <div className={`mt-6 ${grid}`}>{shown.slice(0, limit).map((item, i) => card(item, i))}</div>
                {shown.length > limit ? (
                  <div className="mt-10 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setLimit((n) => n + PAGE)}
                      className="h-11 rounded-full bg-km-button px-6 text-[16px] font-medium text-white outline-none transition-colors hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:h-10"
                    >
                      Show more
                    </button>
                  </div>
                ) : null}
              </>
            ) : onlyBooks && f.course ? null : (
              <EmptyState
                title="Nothing matches these filters"
                icon={f.cats.length === 1 ? f.cats[0] : "free"}
                line={anyFilter ? undefined : "Try a different search, or check back tomorrow."}
                action={
                  anyFilter ? (
                    <button type="button" onClick={reset} className={secondary}>
                      Clear the filters
                    </button>
                  ) : undefined
                }
              />
            )}

            {now !== null && onlyBooks && f.subject && f.course && shown.length < 4 ? (
              <SparseResults course={f.course} others={classes.filter((c) => c.key !== f.course)} onCourse={(course) => set({ course })} />
            ) : null}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
