"use client";

import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";

import type { MarketListing } from "@/components/seller/seller-data";
import { subjectName, subjectOf } from "@/lib/market/book-subjects";
import { agoText } from "@/lib/market/impact";

import { useV9BookRequests } from "./use-v9-book-requests";
import { V9BookRequestForm } from "./v9-book-request-form";
import { w } from "./v9-ui";

const FIRST = 12;
const REQ_FIRST = 3; // requested books shown before "Show all requested books"
const CHIPS = 6; // subject chips under the search
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const classCode = /^([a-z]{2,4})\s*(\d{2,3}[a-z]?)$/i;

// Books, second layout (/booksv2, 2026-12-09, docs/decisions.md). Same features as v9-books.tsx, placed differently:
// 1. On top, on plain white (the purple band and the counts were dropped 2026-12-09): "Books", the search box (subject,
//    class or title) and subject chips (the subjects with the most books and requests) that fill the search.
// 2. Below it, books for sale take the wide column (the "Have books from last semester? List a book" card sits top right, next to the title and search), and the requests
//    sit in a rail on the right: "Requested books" (I need this too / Have it? List it; yours can be removed),
//    Show all, and a "Request a book" button beside the heading, which opens the request form under the search band.
//    On phones the rail comes after the books.
export function V9BooksV2({ books, card, now }: { books: MarketListing[]; card: (item: MarketListing, i: number) => ReactNode; now: number }) {
  const { requests, add, toggleNeed, remove, canUse, notReady } = useV9BookRequests();
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [allReq, setAllReq] = useState(false);
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState("");
  const formRef = useRef<HTMLElement>(null);
  const query = q.trim();

  // A book matches its subject code ("econ"), subject name ("economics"), class ("ECON 101", "econ101") or title.
  const hit = (title: string, course: string | null) => {
    if (!query) return true;
    const ql = query.toLowerCase();
    const code = course ? subjectOf(course) : "";
    return (
      (!!code && (code.toLowerCase().startsWith(ql) || subjectName(code).toLowerCase().includes(ql))) ||
      (!!course && squash(course).includes(squash(query))) ||
      title.toLowerCase().includes(ql)
    );
  };
  const shown = books.filter((b) => hit(b.title, b.where));
  const wanted = (requests ?? []).filter((r) => hit(r.title, r.course));
  const list = all || query ? shown : shown.slice(0, FIRST);
  const reqList = allReq ? wanted : wanted.slice(0, REQ_FIRST);

  // Subject chips: the subjects with the most books and requests together.
  const counts = new Map<string, number>();
  for (const c of [...books.map((b) => b.where), ...(requests ?? []).map((r) => r.course ?? "")]) {
    const code = c.trim() ? subjectOf(c) : "";
    if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  const chips = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, CHIPS)
    .map(([code]) => code);

  // What the request form starts with: a class code goes in Class, other words in the title.
  const m = query.match(classCode);
  const isSubject = !m && chips.some((c) => c.toLowerCase() === query.toLowerCase() || subjectName(c).toLowerCase() === query.toLowerCase());
  const startCourse = m ? `${m[1].toUpperCase()} ${m[2].toUpperCase()}` : "";
  const startTitle = m || isSubject ? "" : query;

  const openAsk = () => {
    setAsking(true);
    setDone("");
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const chip = (label: string, on: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`${w.chip} h-8 px-3 text-[13px] ${on ? "border-(--w-brand) bg-(--w-brand) text-white" : w.chipOff}`}
    >
      {label}
    </button>
  );

  return (
    <div>
      {/* Two columns from 1024px (2026-12-09): on the left the search, the subject chips and the books for sale; on the
          right the "Have books from last semester? List a book" bar, level with the search, and right under it the
          Requested books. On phones: search, the bar, Requested books, then the chips and books for sale. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-x-10 2xl:grid-cols-[minmax(0,1fr)_460px]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <h1 id="books2-h" className="sr-only">
            Books
          </h1>
          {/* No visible "Books" title (2026-12-09): the search starts the page, and from 1024px its bottom lines up
              with the bottom of the Pickup near box in the sidebar (1px lower than the page's top padding). */}
          <div className="relative min-w-0 lg:mt-px">
            <label htmlFor="book2-search" className="sr-only">
              Search books by subject, class or title
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-(--w-muted)" aria-hidden="true" />
            <input
              id="book2-search"
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setDone("");
              }}
              placeholder="Search a subject, class or title: Economics, ECON 201…"
              autoComplete="off"
              className="h-12 w-full rounded-full border border-(--w-line) bg-white pl-12 pr-12 text-[16px] outline-none placeholder:text-(--w-muted) focus:border-(--w-cta) focus:ring-4 focus:ring-(--w-tint) [&::-webkit-search-cancel-button]:hidden"
            />
            {q ? (
              <button
                type="button"
                aria-label="Clear book search"
                onClick={() => setQ("")}
                className={`absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-(--w-muted) hover:bg-(--w-tile) ${w.focus}`}
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* "Have books from last semester? List a book": one slim line, the search bar's height and level with it. */}
        <div className="lg:col-start-2 lg:row-start-1">
          <div className="mt-3 flex h-12 items-center gap-3 rounded-full bg-(--w-tint) pl-5 pr-1.5 lg:mt-px">
            <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-(--w-ink)">
              <span className="sm:hidden">Have old books?</span>
              <span className="hidden sm:inline">Have books from last semester?</span>
            </p>
            <Link
              href="/sell/new"
              className={`inline-flex h-9 shrink-0 items-center rounded-full bg-(--w-cta) px-4 text-[15px] font-semibold text-white hover:bg-(--w-cta-hover) ${w.focus}`}
            >
              List a book
            </Link>
          </div>
        </div>

        <aside aria-labelledby="books2-wanted-h" className="mt-6 min-w-0 lg:col-start-2 lg:row-start-2">
          <div className="flex items-center justify-between gap-3">
            <h2 id="books2-wanted-h" className="min-w-0 truncate text-[18px] font-semibold">
              {query ? `Requested books for “${query}”` : "Requested books"}
            </h2>
            {canUse ? (
              <button
                type="button"
                aria-expanded={asking}
                onClick={openAsk}
                className={`-my-1 inline-flex h-9 shrink-0 items-center rounded-full border-2 border-(--w-brand) bg-white px-4 text-[14px] font-semibold text-(--w-brand) hover:bg-(--w-tint) ${w.focus}`}
              >
                Request a book
              </button>
            ) : (
              <Link
                href="/login?next=/"
                className={`-my-1 inline-flex h-9 shrink-0 items-center rounded-full border-2 border-(--w-brand) bg-white px-4 text-[14px] font-semibold text-(--w-brand) hover:bg-(--w-tint) ${w.focus}`}
              >
                Request a book
              </Link>
            )}
          </div>

          {notReady ? (
            <p className="mt-4 text-[14px] text-(--w-muted)">Requested books turn on once the database is updated.</p>
          ) : requests === null ? null : reqList.length ? (
            <ul className="mt-3 border-t border-(--w-line)">
              {reqList.map((r) => (
                <li key={r.id} className="border-b border-(--w-line) py-3">
                  <p className="flex min-w-0 items-center gap-2">
                    <span className="min-w-0 truncate text-[15px] font-semibold" title={r.note ? `${r.title} (${r.note})` : r.title}>
                      {r.title}
                    </span>
                    {r.course ? <span className={`${w.capsTag} ml-auto shrink-0 bg-(--w-tint) text-(--w-brand)`}>{r.course}</span> : null}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-(--w-muted)">
                    {r.wants === 1 ? "1 wants it" : `${r.wants} want it`} · {agoText(r.at, now)}
                    {r.note ? ` · ${r.note}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {r.mine ? (
                      <>
                        <span className={`${w.capsTag} bg-(--w-free-tint) text-(--w-free)`}>Your request</span>
                        <button
                          type="button"
                          onClick={() => remove(r.id)}
                          className={`ml-auto rounded-md text-[14px] font-semibold text-(--w-link) hover:underline ${w.focus}`}
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-pressed={r.needToo}
                          onClick={() => toggleNeed(r.id)}
                          className={`${w.chip} h-8 px-3 text-[13px] ${r.needToo ? "border-(--w-free) bg-(--w-free-tint) text-(--w-free)" : w.chipOff}`}
                        >
                          {r.needToo ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
                          {r.needToo ? "You need it too" : "Me too"}
                        </button>
                        <Link
                          href="/sell/new"
                          className={`inline-flex h-8 items-center rounded-full bg-(--w-cta) px-3 text-[13px] font-semibold text-white hover:bg-(--w-cta-hover) ${w.focus}`}
                        >
                          Have it? List it
                        </Link>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-2xl bg-(--w-tile) px-4 py-5 text-center text-[14px] text-(--w-ink-2)">
              {query ? "Nobody has asked for this yet." : "No requests yet."}
            </p>
          )}

          {wanted.length > REQ_FIRST && !notReady ? (
            <button
              type="button"
              aria-expanded={allReq}
              onClick={() => setAllReq(!allReq)}
              className={`mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-(--w-brand) bg-white text-[15px] font-semibold text-(--w-brand) hover:bg-(--w-tint) ${w.focus}`}
            >
              {allReq ? "Show fewer" : `Show all requested books (${wanted.length})`}
              <ChevronDown className={`size-4 transition-transform ${allReq ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          ) : null}
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          {chips.length ? (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Subjects">
              {chip("All subjects", !query, () => setQ(""))}
              {chips.map((c) => chip(c, query.toLowerCase() === c.toLowerCase(), () => setQ(query.toLowerCase() === c.toLowerCase() ? "" : c)))}
            </div>
          ) : null}

          {asking || done ? (
            <section ref={formRef} aria-label="Request a book" className="mt-4 scroll-mt-28 rounded-3xl border border-(--w-tint-strong) bg-white p-5 sm:p-6">
              {asking ? (
                <>
                  <h2 className="text-[18px] font-semibold">Request a book</h2>
                  <V9BookRequestForm
                    key={query}
                    initialTitle={startTitle}
                    initialCourse={startCourse}
                    onCancel={() => setAsking(false)}
                    onSubmit={async (title, course, note) => {
                      const err = await add(title, course, note);
                      if (!err) {
                        setAsking(false);
                        setDone(`Requested "${title.trim()}". It's under Requested books now.`);
                      }
                      return err;
                    }}
                  />
                </>
              ) : null}
              {done ? (
                <p role="status" className="text-[15px] font-semibold text-(--w-free)">
                  {done}
                </p>
              ) : null}
            </section>
          ) : null}

          <div className="mt-8">
            <section aria-labelledby="books2-sale-h" className="min-w-0">
              <h2 id="books2-sale-h" className={w.h2}>
                {query
                  ? shown.length
                    ? `${shown.length} book${shown.length === 1 ? "" : "s"} for “${query}”`
                    : `No books for sale for “${query}” yet`
                  : "For sale"}
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 2xl:grid-cols-4 min-[1900px]:grid-cols-5">
                {list.map((b, i) => card(b, i))}
              </div>
              {!query && !all && shown.length > FIRST ? (
                <button
                  type="button"
                  onClick={() => setAll(true)}
                  className={`mt-8 h-12 rounded-full border-2 border-(--w-brand) px-8 text-[16px] font-semibold text-(--w-brand) hover:bg-(--w-tint) ${w.focus}`}
                >
                  Show all {shown.length} books
                </button>
              ) : null}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
