"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { classOptions, subjectName, subjectOptions } from "@/lib/market/book-subjects";
import type { Category } from "@/lib/market/listings";
import { V7Footer } from "../market-v7/v7-footer";
import { V7Header } from "../market-v7/v7-header";
import { applyFilters, areas, booksOnly, categoryNames, kindOf, kinds, noFilters, sortListings, type Area, type Filters, type Kind } from "@/lib/market/filters";
import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { V1Card } from "./v1-card";
import { V1Logo } from "./v1-logo";
import { V1Select } from "./v1-select";
import { v1Font } from "./v1-ui";

const allCats = Object.keys(categoryNames) as Category[];
const roomCats = allCats.filter((c) => c !== "books");
// The three parts of campus (residence halls per v7-filters.ts), shown with Kenyon's own names.
const areaNames: Record<Area, string> = { north: "North campus", south: "South campus", firstyear: "First-year quad" };

type Section = "room" | "books" | "free";
// Each section has its own color (the site purple #6D28D9 like the logo and Search button, an orange, and a green for Free):
// a soft tint with colored text, and the solid color with white text when picked.
const sections: { key: Section; label: string; off: string; on: string }[] = [
  { key: "room", label: "Dorm & More", off: "bg-[#f1eafd] text-[#6D28D9] hover:bg-[#e6dafb]", on: "bg-[#6D28D9] text-white" },
  { key: "books", label: "Books", off: "bg-[#fdeee2] text-[#b4500f] hover:bg-[#fbe1cc]", on: "bg-[#c2570f] text-white" },
  { key: "free", label: "Free", off: "bg-[#e6f4ec] text-[#1b6b43] hover:bg-[#d5ecdf]", on: "bg-[#1b6b43] text-white" },
];

// Design v1 home (2026-10-30, Depop style). The original header stays as it is. Under it, one row: the three
// color-coded section buttons on the left (Dorm & More = every category but books, Books, Free; picking the active
// one again shows everything) and the menus on the right (Location: North campus, South campus or First-year quad, except
// for Books; Subject and Class inside Books; and Type). Then a 5-column grid of borderless square cards, newest first. No big title on screen. Address parameters: q, type, cat, area, subject, class (the same names as v7).
export function V1Home({ email }: { email: string | null }) {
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

  const section: Section | null =
    f.kind === "free" ? "free" : onlyBooks ? "books" : f.cats.length && !f.cats.includes("books") ? "room" : null;
  const pickSection = (key: Section) => {
    const kind = f.kind === "free" ? "all" : f.kind;
    // Books have a course code instead of a pickup dorm, so the area filter is cleared for Books.
    if (key === section) set({ cats: [], kind, subject: null, course: null });
    else if (key === "free") set({ kind: "free", cats: [], subject: null, course: null });
    else set({ cats: key === "books" ? ["books"] : roomCats, kind, subject: null, course: null, ...(key === "books" ? { areas: [], dorms: [] } : {}) });
  };

  const anyFilter = f.kind !== "all" || f.cats.length > 0 || f.areas.length > 0;
  // No big title on screen (2026-10-30): the section buttons, menus and search box already say what's shown.
  // Screen readers still get a heading that names it.
  const title = f.query
    ? `Results for “${f.query}”`
    : onlyBooks && f.course
      ? `${f.course} books`
      : onlyBooks && f.subject
        ? `${subjectName(f.subject)} books`
        : "Listings";

  return (
    <div className="flex min-h-screen flex-col bg-white font-['Plus_Jakarta_Sans_Variable',system-ui,sans-serif] text-ink [&_button]:font-[inherit] [&_input]:font-[inherit] [&_select]:font-[inherit]">
      <V7Header email={email} query={f.query} onQuery={(query) => set({ query })} logo={<V1Logo />} />

      <main className={`mx-auto w-full max-w-[1200px] flex-1 px-4 pb-20 pt-6 sm:px-6 ${v1Font} text-[#111111]`}>
        <h1 className="sr-only">{title}</h1>
        <p className="sr-only" aria-live="polite">{now === null ? " " : `${shown.length} item${shown.length === 1 ? "" : "s"}`}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          <nav aria-label="Sections" className="flex flex-wrap items-center gap-2 sm:gap-3">
            {sections.map((x) => (
              <button
                key={x.key}
                type="button"
                aria-pressed={section === x.key}
                onClick={() => pickSection(x.key)}
                className={`flex h-11 items-center rounded-full px-[18px] text-[16px] font-semibold sm:h-[52px] sm:px-8 sm:text-[18px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 ${
                  section === x.key ? x.on : x.off
                }`}
              >
                {x.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {!onlyBooks ? (
              <V1Select
                label="Location"
                value={f.areas[0] ?? "any"}
                onChange={(v) => set({ areas: v === "any" ? [] : [v as Area], dorms: [] })}
                options={[
                  { value: "any", label: "Anywhere on campus" },
                  ...areas.map((a) => ({ value: a.key, label: `${areaNames[a.key]} (${byArea.filter((l) => a.dorms.includes(l.where)).length})` })),
                ]}
              />
            ) : null}
            {onlyBooks ? (
              <V1Select
                label="Subject"
                value={f.subject ?? ""}
                onChange={(v) => set({ subject: v || null, course: null })}
                options={[{ value: "", label: "All subjects" }, ...subjects.map((s) => ({ value: s.key, label: `${s.label} (${s.count})` }))]}
              />
            ) : null}
            {onlyBooks && f.subject ? (
              <V1Select
                label="Class"
                value={f.course ?? ""}
                onChange={(v) => set({ course: v || null })}
                options={[{ value: "", label: "All classes" }, ...classes.map((c) => ({ value: c.key, label: `${c.label} (${c.count})` }))]}
              />
            ) : null}
            {f.kind !== "free" ? (
              <V1Select
                label="Type"
                value={f.kind}
                onChange={(v) => set({ kind: v as Kind })}
                options={kinds.filter((k) => k.key !== "free").map((k) => ({ value: k.key, label: k.key === "all" ? "All types" : `${k.label} (${byKind.filter((l) => kindOf(l) === k.key).length})` }))}
              />
            ) : null}
          </div>
        </div>

        {now === null ? (
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i}>
                <div className="aspect-square animate-pulse rounded-xl bg-[#f3f3f3]" />
                <div className="mt-2.5 h-4 w-1/3 animate-pulse rounded bg-[#f3f3f3]" />
                <div className="mt-1.5 h-4 w-3/4 animate-pulse rounded bg-[#f3f3f3]" />
              </div>
            ))}
          </div>
        ) : shown.length ? (
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {shown.map((item, i) => (
              <V1Card key={item.id} item={item} now={now} priority={i < 5} />
            ))}
          </div>
        ) : !listings.length ? (
          <div className="mt-20 text-center">
            <p className="text-[18px] font-bold">Nothing for sale yet</p>
            <p className="mt-1 text-[15px] text-[#707070]">
              <Link href="/login?next=/sell/new" className="font-semibold text-[#111111] underline underline-offset-4 outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-[#6D28D9]">
                List the first thing
              </Link>
            </p>
          </div>
        ) : (
          <div className="mt-20 text-center">
            <p className="text-[18px] font-bold">Nothing matches</p>
            <p className="mt-1 text-[15px] text-[#707070]">
              {anyFilter ? (
                <button
                  type="button"
                  onClick={() => setF({ ...noFilters, query: f.query })}
                  className="font-semibold text-[#111111] underline underline-offset-4 outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
                >
                  Clear the filters
                </button>
              ) : (
                "Try a different search, or check back tomorrow."
              )}
            </p>
          </div>
        )}
      </main>
      <V7Footer />
    </div>
  );
}
