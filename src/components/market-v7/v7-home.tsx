"use client";

import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import type { Category } from "@/lib/market/listings";
import { classOptions, subjectName, subjectOptions } from "@/lib/market/book-subjects";
import { V7ActiveFilters, type ActiveFilter } from "./v7-active-filters";
import { V7BookFilters } from "./v7-book-filters";
import { V7Card } from "./v7-card";
import { V7FilterRail, type RailCounts } from "./v7-filter-rail";
import {
  applyFilters,
  areas,
  bandOf,
  bands,
  booksOnly,
  categoryNames,
  kindOf,
  kinds,
  noFilters,
  sortListings,
  sorts,
  type Area,
  type Filters,
  type Kind,
  type PriceBand,
  type SortKey,
} from "@/lib/market/filters";
import { V7Footer } from "./v7-footer";
import { V7Header } from "./v7-header";
import { V7SparseResults } from "./v7-sparse-results";
import { currentPrice } from "../seller/seller-data";

const allCats = Object.keys(categoryNames) as Category[];
const listOf = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

// Main page (2026-10-17: "filter rail", then option A: the rail in the seller sidebar's panel style). Header with the
// search bar; a left panel with Sell something, Type, Category, Pickup near and Price (behind a Filters button on
// phones); the results with the filters in use as removable chips, a sort menu and a 4-column grid of compact cards. With Books as the only category, subject and class rows appear.
// Listings come from the shared sample store, so your own listings and auctions show up too.
export function V7Home({ email }: { email: string | null }) {
  const { now, listings: all } = useMarket();
  const { blocked, summary, person } = useProfiles();
  const [f, setF] = useState<Filters>(noFilters);
  const [sort, setSort] = useState<SortKey>("newest");
  const [railOpen, setRailOpen] = useState(false);
  const set = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));

  // Keep the search and filters in the address (?q=lamp&type=auction&cat=furniture,kitchen&dorm=Mather&price=10to25
  // &sort=dropping, plus subject and class for books), so a reload, Back or a shared link shows the same results.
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

  // What buyers can see: for sale or free, from anyone you haven't blocked.
  const listings = useMemo(() => all.filter((l) => (l.status === "active" || l.status === "free") && !blocked.includes(sellerIdOf(l))), [all, blocked]);
  const books = useMemo(() => listings.filter((l) => l.category === "books"), [listings]);
  const subjects = useMemo(() => subjectOptions(books), [books]);

  const t = now ?? 0;
  const shown = now === null ? [] : sortListings(applyFilters(listings, f, t), sort, t);

  // Each filter's counts leave that filter itself out, so they say what picking it would show.
  const counts: RailCounts = useMemo(() => {
    const byKind = applyFilters(listings, f, t, "kind");
    const byCat = applyFilters(listings, f, t, "cats");
    const byDorm = applyFilters(listings, f, t, "dorms").filter((l) => l.category !== "books");
    const byPrice = applyFilters(listings, f, t, "price");
    const dormCounts = new Map<string, number>();
    for (const l of byDorm) dormCounts.set(l.where, (dormCounts.get(l.where) ?? 0) + 1);
    for (const d of f.dorms) if (!dormCounts.has(d)) dormCounts.set(d, 0);
    const areaCounts = Object.fromEntries(areas.map((a) => [a.key, byDorm.filter((l) => a.dorms.includes(l.where)).length])) as Record<Area, number>;
    return {
      areas: areaCounts,
      kind: { all: byKind.length, buy: 0, auction: 0, free: 0, ...Object.fromEntries(kinds.slice(1).map((k) => [k.key, byKind.filter((l) => kindOf(l) === k.key).length])) },
      cats: Object.fromEntries(allCats.map((c) => [c, byCat.filter((l) => l.category === c).length])) as Record<Category, number>,
      dorms: [...dormCounts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
      price: {
        any: byPrice.length,
        ...Object.fromEntries(bands.slice(1).map((b) => [b.key, byPrice.filter((l) => bandOf(currentPrice(l, t)) === b.key).length])),
      } as Record<PriceBand, number>,
    };
  }, [listings, f, t]);

  const pickCats = (cats: Category[]) => set({ cats, subject: null, course: null });
  const active: ActiveFilter[] = [
    ...(f.kind !== "all" ? [{ key: "kind", label: kinds.find((k) => k.key === f.kind)!.label, clear: () => set({ kind: "all" }) }] : []),
    ...f.cats.map((c) => ({ key: `cat-${c}`, label: categoryNames[c], clear: () => pickCats(f.cats.filter((x) => x !== c)) })),
    ...f.areas.map((a) => ({ key: `area-${a}`, label: areas.find((x) => x.key === a)!.label, clear: () => set({ areas: f.areas.filter((x) => x !== a) }) })),
    ...f.dorms.map((d) => ({ key: `dorm-${d}`, label: d, clear: () => set({ dorms: f.dorms.filter((x) => x !== d) }) })),
    ...(f.price !== "any" ? [{ key: "price", label: bands.find((b) => b.key === f.price)!.label, clear: () => set({ price: "any" }) }] : []),
  ];
  const clearAll = () => setF({ ...noFilters, query: f.query });

  const onlyBooks = booksOnly(f);
  const catNames = f.cats.map((c) => categoryNames[c]);
  const title = f.query
    ? `Results for “${f.query}”`
    : onlyBooks && f.course
      ? `${f.course} books`
      : onlyBooks && f.subject
        ? `${subjectName(f.subject)} books`
        : catNames.length
          ? listOf(catNames)
          : f.kind === "free"
            ? "Free"
            : f.kind === "auction"
              ? "Auctions"
              : "";

  return (
    <div className="flex min-h-screen flex-col bg-white font-['Plus_Jakarta_Sans_Variable',system-ui,sans-serif] text-ink [&_input]:font-[inherit] [&_select]:font-[inherit] [&_button]:font-[inherit]">
      <V7Header email={email} query={f.query} onQuery={(query) => set({ query })} />
      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-5 px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:flex-row lg:items-start lg:gap-6">
        <aside aria-label="Filters" id="filters" className={`lg:block lg:w-[200px] lg:shrink-0 ${railOpen ? "block" : "hidden"}`}>
          <V7FilterRail
            kind={f.kind}
            cats={f.cats}
            areas={f.areas}
            dorms={f.dorms}
            price={f.price}
            counts={counts}
            onKind={(kind) => set({ kind })}
            onCats={pickCats}
            onAreas={(areas) => set({ areas })}
            onDorms={(dorms) => set({ dorms })}
            onPrice={(price) => set({ price })}
          />
        </aside>

        <main className="min-w-0 flex-1">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              {/* No heading on the plain, unfiltered page (2026-10-17); screen readers still get one. */}
              <h1 className={title ? "mb-1 text-[26px] font-semibold tracking-[-0.03em] text-ink sm:text-[30px]" : "sr-only"}>{title || "Listings"}</h1>
              <p className="text-[14px] text-[#5c566b]">{now === null ? " " : `${shown.length} item${shown.length === 1 ? "" : "s"}`}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={railOpen}
                aria-controls="filters"
                onClick={() => setRailOpen((o) => !o)}
                className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum lg:hidden"
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filters
                {active.length ? <span className="rounded-full bg-plum px-1.5 text-[12px] font-semibold text-white">{active.length}</span> : null}
              </button>
              <label className="flex items-center gap-2 text-[13px] text-[#5c566b]">
                Sort
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-9 rounded-lg bg-white px-2 text-[13px] text-ink ring-1 ring-black/15 outline-none focus:ring-2 focus:ring-plum"
                >
                  {sorts.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {active.length ? (
            <div className="mt-4">
              <V7ActiveFilters items={active} onClearAll={clearAll} />
            </div>
          ) : null}

          {onlyBooks ? (
            <>
              {!f.subject && !f.query ? <p className="mt-3 text-[14px] text-[#5c566b]">Tip: search a course code like MATH 111.</p> : null}
              <V7BookFilters
                subjects={subjects}
                subject={f.subject}
                onSubject={(subject) => set({ subject, course: null })}
                classes={f.subject ? classOptions(books, f.subject) : []}
                course={f.course}
                onCourse={(course) => set({ course })}
                subjectLabel={f.subject ? subjectName(f.subject) : ""}
              />
            </>
          ) : null}

          {now === null ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-[#f7f6f4]" />
              ))}
            </div>
          ) : shown.length ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map((item, i) => (
                <V7Card
                  key={item.id}
                  item={item}
                  now={now}
                  hideCourse={!!f.course}
                  priority={i < 4}
                  seller={{ name: person(sellerIdOf(item)).name, summary: summary(sellerIdOf(item), "seller") }}
                />
              ))}
            </div>
          ) : onlyBooks && f.course ? null : !listings.length ? (
            <div className="mt-16 text-center">
              <p className="text-[17px] font-medium text-ink">Nothing for sale yet</p>
              <p className="mt-1 text-[14px] text-[#5c566b]">
                <Link href="/login?next=/sell/new" className="font-semibold text-plum underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum">
                  List the first thing
                </Link>
              </p>
            </div>
          ) : (
            <div className="mt-16 text-center">
              <p className="text-[17px] font-medium text-ink">Nothing matches these filters</p>
              <p className="mt-1 text-[14px] text-[#5c566b]">
                {active.length ? (
                  <button type="button" onClick={clearAll} className="font-semibold text-plum underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum">
                    Clear the filters
                  </button>
                ) : (
                  "Try a different search, or check back tomorrow."
                )}
              </p>
            </div>
          )}

          {now !== null && onlyBooks && f.subject && f.course && shown.length < 4 ? (
            <V7SparseResults course={f.course} others={classOptions(books, f.subject).filter((c) => c.key !== f.course)} onCourse={(course) => set({ course })} />
          ) : null}
        </main>
      </div>
      <V7Footer />
    </div>
  );
}
