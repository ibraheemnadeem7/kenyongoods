"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { classOptions, subjectName, subjectOptions } from "@/lib/market/book-subjects";
import type { Category } from "@/lib/market/listings";
import { applyFilters, areas, booksOnly, categoryNames, kindOf, kinds, noFilters, sortListings, type Area, type Filters, type Kind } from "@/lib/market/filters";
import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { V2Card } from "./v2-card";
import { V2SectionTabs, type V2Section } from "./v2-section-tabs";
import { V2Select } from "./v2-select";
import { V2Shell } from "./v2-shell";
import { v2Link } from "./v2-ui";

const allCats = Object.keys(categoryNames) as Category[];
const roomCats = allCats.filter((c) => c !== "books");
const areaNames: Record<Area, string> = { north: "North campus", south: "South campus", firstyear: "First-year quad" };

// Design v2 home (2026-10-31). Same features as the v1 home, new look: the header (search filters as you type), then one
// browse bar with the section tabs on the left (All, Dorm & More, Books, Free) and the menus on the right (Location,
// except for Books; Subject and Class inside Books; Type, except on Free), then a 4-column grid of 4:5 cards, newest
// first. No big title on screen. Address parameters: q, type, cat, area, subject, class (the same names as v1 and v7).
export function V2Home({ email }: { email: string | null }) {
  const { now, listings: all } = useMarket();
  const { blocked } = useProfiles();
  const [f, setF] = useState<Filters>(noFilters);
  const set = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));

  // Read the filters from the address once, then keep the address in step.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const cats = (u.get("cat") ?? "").split(",").filter((c): c is Category => allCats.includes(c as Category));
    const type = u.get("type") ?? "all";
    const only = cats.length === 1 && cats[0] === "books";
    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of the address after mount */
    setF({
      ...noFilters,
      query: u.get("q") ?? "",
      kind: kinds.some((k) => k.key === type) ? (type as Kind) : "all",
      cats,
      areas: (u.get("area") ?? "").split(",").filter((a): a is Area => areas.some((x) => x.key === a)).slice(0, 1),
      subject: only ? u.get("subject") : null,
      course: only && u.get("subject") ? u.get("class") : null,
    });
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
    if (f.subject) u.set("subject", f.subject);
    if (f.course) u.set("class", f.course);
    const next = `${window.location.pathname}${u.size ? `?${u}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [ready, f]);

  // What buyers can see: for sale or free, from anyone you haven't blocked.
  const listings = useMemo(() => all.filter((l) => (l.status === "active" || l.status === "free") && !blocked.includes(sellerIdOf(l))), [all, blocked]);
  const books = useMemo(() => listings.filter((l) => l.category === "books"), [listings]);
  const t = now ?? 0;
  const shown = now === null ? [] : sortListings(applyFilters(listings, f, t), "newest", t);

  // Counts in the menus leave that menu's own filter out, so they say what picking it would show.
  const byKind = applyFilters(listings, f, t, "kind");
  const byArea = applyFilters(listings, f, t, "dorms").filter((l) => l.category !== "books");

  const onlyBooks = booksOnly(f);
  const subjects = subjectOptions(books);
  const classes = f.subject ? classOptions(books, f.subject) : [];

  const section: V2Section =
    f.kind === "free" ? "free" : onlyBooks ? "books" : f.cats.length && !f.cats.includes("books") ? "room" : "all";
  const pick = (key: V2Section) => {
    const kind = f.kind === "free" ? "all" : f.kind;
    // All, or the active tab again: show everything (v1 behavior). Books have a course code instead of a pickup
    // dorm, so the area filter is cleared for Books.
    if (key === "all" || key === section) set({ cats: [], kind, subject: null, course: null });
    else if (key === "free") set({ kind: "free", cats: [], subject: null, course: null });
    else set({ cats: key === "books" ? ["books"] : roomCats, kind, subject: null, course: null, ...(key === "books" ? { areas: [], dorms: [] } : {}) });
  };

  const anyFilter = f.kind !== "all" || f.cats.length > 0 || f.areas.length > 0;
  // No big title on screen: the tabs, menus and search box already say what's shown. Screen readers get a heading.
  const title = f.query
    ? `Results for “${f.query}”`
    : onlyBooks && f.course
      ? `${f.course} books`
      : onlyBooks && f.subject
        ? `${subjectName(f.subject)} books`
        : "Listings";
  const grid = "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4";

  return (
    <V2Shell email={email} active="buy" query={f.query} onQuery={(query) => set({ query })}>
      <div className="pb-20 pt-4 sm:pt-5">
        <h1 className="sr-only">{title}</h1>
        <p className="sr-only" aria-live="polite">
          {now === null ? " " : `${shown.length} item${shown.length === 1 ? "" : "s"}`}
        </p>

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-(--gg-line)">
          <V2SectionTabs active={section} onPick={pick} />
          <div className="flex flex-wrap items-center gap-2.5 pb-2.5">
            {!onlyBooks ? (
              <V2Select
                label="Location"
                value={f.areas[0] ?? "any"}
                onChange={(v) => set({ areas: v === "any" ? [] : [v as Area], dorms: [] })}
                options={[
                  { value: "any", label: "Anywhere" },
                  ...areas.map((a) => ({ value: a.key, label: `${areaNames[a.key]} (${byArea.filter((l) => a.dorms.includes(l.where)).length})` })),
                ]}
              />
            ) : null}
            {onlyBooks ? (
              <V2Select
                label="Subject"
                value={f.subject ?? ""}
                onChange={(v) => set({ subject: v || null, course: null })}
                options={[{ value: "", label: "All subjects" }, ...subjects.map((s) => ({ value: s.key, label: `${s.label} (${s.count})` }))]}
              />
            ) : null}
            {onlyBooks && f.subject ? (
              <V2Select
                label="Class"
                value={f.course ?? ""}
                onChange={(v) => set({ course: v || null })}
                options={[{ value: "", label: "All classes" }, ...classes.map((c) => ({ value: c.key, label: `${c.label} (${c.count})` }))]}
              />
            ) : null}
            {f.kind !== "free" ? (
              <V2Select
                label="Type"
                value={f.kind}
                onChange={(v) => set({ kind: v as Kind })}
                options={kinds
                  .filter((k) => k.key !== "free")
                  .map((k) => ({ value: k.key, label: k.key === "all" ? "All types" : `${k.label} (${byKind.filter((l) => kindOf(l) === k.key).length})` }))}
              />
            ) : null}
          </div>
        </div>

        {now === null ? (
          <div className={`mt-7 ${grid}`} aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i}>
                <div className="aspect-[4/5] animate-pulse rounded-[8px] bg-(--gg-sunken)" />
                <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-(--gg-sunken)" />
                <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-(--gg-sunken)" />
              </div>
            ))}
          </div>
        ) : shown.length ? (
          <div className={`mt-7 ${grid}`}>
            {shown.map((item, i) => (
              <V2Card key={item.id} item={item} now={now} priority={i < 4} />
            ))}
          </div>
        ) : !listings.length ? (
          <div className="mt-20 text-center">
            <p className="text-[18px] font-semibold">Nothing for sale yet</p>
            <p className="mt-1 text-[15px] text-(--gg-muted)">
              <Link href="/login?next=/sell/new" className={v2Link}>
                List the first thing
              </Link>
            </p>
          </div>
        ) : (
          <div className="mt-20 text-center">
            <p className="text-[18px] font-semibold">Nothing matches</p>
            <p className="mt-1 text-[15px] text-(--gg-muted)">
              {anyFilter ? (
                <button type="button" onClick={() => setF({ ...noFilters, query: f.query })} className={v2Link}>
                  Clear the filters
                </button>
              ) : (
                "Try a different search, or check back tomorrow."
              )}
            </p>
          </div>
        )}
      </div>
    </V2Shell>
  );
}
