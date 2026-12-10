"use client";

import { BookOpen, ChevronDown, Search, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import type { MarketListing } from "@/components/seller/seller-data";
import { subjectName, subjectOf } from "@/lib/market/book-subjects";

import { useV9BookRequests } from "./use-v9-book-requests";
import { V9BookRequestForm } from "./v9-book-request-form";
import { V9RequestedBooks } from "./v9-requested-books";
import { w } from "./v9-ui";

const FIRST = 12;
const REQ_FIRST = 3; // requested books shown before "View all"
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const classCode = /^([a-z]{2,4})\s*(\d{2,3}[a-z]?)$/i;

// The Books section (2026-11-30, docs/decisions.md): no subject tiles. The title and a search box (subject, class
// or title) with a "Didn't find the book you're looking for? Request a book" card beside them (the form opens under
// them), then "Requested books" (the books students asked for, which sellers can see; the top 3, then View all),
// then the books for sale. Searching narrows the requests and the books.
export function V9Books({ books, card, now }: { books: MarketListing[]; card: (item: MarketListing, i: number) => ReactNode; now: number }) {
  const { requests, add, toggleNeed, remove, canUse, notReady } = useV9BookRequests();
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [allReq, setAllReq] = useState(false); // Requested books: the top 3, or all of them
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState("");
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

  // What the request form starts with: a class code goes in Class, other words in the title.
  const m = query.match(classCode);
  const looksLikeSubject =
    !m && books.some((b) => subjectOf(b.where).toLowerCase() === query.toLowerCase() || subjectName(subjectOf(b.where)).toLowerCase() === query.toLowerCase());
  const startCourse = m ? `${m[1].toUpperCase()} ${m[2].toUpperCase()}` : "";
  const startTitle = m || looksLikeSubject ? "" : query;

  // "Didn't find the book…? Request a book": from 1024px a card to the right of the title and search, as tall as
  // both together; below that a slim 48px bar under the search.
  const askBar = (
    <div className="flex h-12 shrink-0 items-center gap-3 rounded-full bg-(--w-tint) pl-1.5 pr-1.5 lg:h-full lg:gap-4 lg:rounded-3xl lg:px-6">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-(--w-brand) lg:size-14">
        <BookOpen className="size-[18px] lg:size-7" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-3 lg:flex-col lg:items-start lg:gap-2.5">
        <h2 id="ask-h" className="min-w-0 flex-1 truncate text-[15px] font-semibold lg:flex-none lg:whitespace-normal lg:text-[18px] lg:leading-6">
          <span className="sm:hidden">Can&rsquo;t find it?</span>
          <span className="hidden sm:inline">Didn&rsquo;t find the book you&rsquo;re looking for?</span>
        </h2>
        {canUse ? (
          <button
            type="button"
            aria-expanded={asking}
            onClick={() => {
              setAsking(!asking);
              setDone("");
            }}
            className={`inline-flex h-9 shrink-0 items-center rounded-full bg-(--w-cta) px-4 text-[15px] font-semibold text-white hover:bg-(--w-cta-hover) lg:h-12 lg:px-6 lg:text-[16px] ${w.focus}`}
          >
            Request a book
          </button>
        ) : (
          <Link
            href="/login?next=/"
            className={`inline-flex h-9 shrink-0 items-center rounded-full bg-(--w-cta) px-4 text-[15px] font-semibold text-white lg:h-12 lg:px-6 lg:text-[16px] ${w.focus}`}
          >
            Sign in to request
          </Link>
        )}
      </div>
    </div>
  );

  // The request form opens under the search row; a confirmation shows there after.
  const askPanel =
    asking || done ? (
      <section aria-labelledby="ask-h" className="mt-4 rounded-3xl bg-(--w-tint) p-5 sm:p-6">
        {asking ? (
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
        ) : null}
        {done ? (
          <p role="status" className="text-[15px] font-semibold text-(--w-free)">
            {done}
          </p>
        ) : null}
      </section>
    ) : null;

  return (
    <div>
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-6 2xl:grid-cols-[minmax(0,720px)_minmax(0,1fr)]">
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] sm:text-[32px]">Books</h1>

          <div className="relative mt-5 min-w-0">
            <label htmlFor="book-search" className="sr-only">
              Search books by subject, class or title
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-(--w-muted)" aria-hidden="true" />
            <input
              id="book-search"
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
        <div className="mt-3 lg:mt-0">{askBar}</div>
      </div>
      {askPanel}

      {requests && (!query || wanted.length) ? (
        <section aria-labelledby="requested-h" className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="requested-h" className={w.h2}>
              {query ? `Requested books for “${query}”` : "Requested books"}
            </h2>
            {wanted.length > REQ_FIRST && !notReady ? (
              <button
                type="button"
                aria-expanded={allReq}
                onClick={() => setAllReq(!allReq)}
                className={`inline-flex h-11 items-center gap-2 rounded-full bg-(--w-brand) px-6 text-[16px] font-semibold text-white shadow-(--w-shadow) transition-colors hover:bg-(--w-brand-ink) ${w.focus}`}
              >
                {allReq ? "Show fewer" : "View all"}
                <ChevronDown className={`size-5 transition-transform ${allReq ? "rotate-180" : ""}`} strokeWidth={2.5} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          {notReady ? (
            <p className="mt-4 text-[15px] text-(--w-muted)">Requested books turn on once the database is updated.</p>
          ) : wanted.length ? (
            <V9RequestedBooks requests={allReq ? wanted : wanted.slice(0, REQ_FIRST)} now={now} onNeed={toggleNeed} onRemove={remove} />
          ) : (
            <p className="mt-4 rounded-2xl bg-(--w-tile) px-5 py-6 text-center text-[15px] text-(--w-ink-2)">No requests yet.</p>
          )}
        </section>
      ) : null}

      <section aria-labelledby="books-h" className="mt-8">
        <h2 id="books-h" className={w.h2}>
          {query
            ? shown.length
              ? `${shown.length} book${shown.length === 1 ? "" : "s"} for “${query}”`
              : `No books for sale for “${query}” yet`
            : "Books for sale"}
        </h2>
        {list.length ? <div className={`mt-4 ${w.grid}`}>{list.map((b, i) => card(b, i))}</div> : null}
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
  );
}
