"use client";

import { ChevronRight, PenLine, Search, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { useMyClasses } from "@/components/market/use-my-classes";
import type { MarketListing } from "@/components/seller/seller-data";
import { subjectName, subjectOf } from "@/lib/market/book-subjects";
import { sampleOthersWanting } from "@/lib/market/class-search";
import { courses, term } from "@/lib/market/courses-spring27";

import { ClassSearch } from "./class-search";
import { WatchBar } from "./watch-bar";

// PROTOTYPE (2026-11-09), the Books section as a visual drill-down: subject tiles -> class tiles -> that class's
// books. Classes come from the registrar's Spring 2027 list; a class with no books offers "Notify me" and "I need
// this book". A search box jumps straight to a class. The URL keeps the place (?subject=ECON&course=ECON+102).
// 2026-11-29: a subject search over the tiles ("econ", "Economics", "ECON") narrows the tiles and lists the books
// for sale in the matching subjects under them; a subject page shows its books first, then its classes.

const tints = ["#e8f4ec", "#e7eef8", "#fdf0e2", "#f9e6ee", "#efe9f8", "#fff6d6", "#e4f2f0", "#f3eee6"];
const tintOf = (code: string) => {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
  return tints[h % tints.length];
};

const codeKey = (s: string) => s.trim().toUpperCase();

export function BooksBrowser({
  books,
  subject,
  course,
  onPick,
  card,
  showSample,
}: {
  books: MarketListing[]; // book listings for sale (not sold)
  subject: string | null;
  course: string | null;
  onPick: (subject: string | null, course: string | null) => void;
  card: (item: MarketListing, i: number) => ReactNode;
  showSample: boolean;
}) {
  const my = useMyClasses();
  const [q, setQ] = useState("");
  const bookCount = new Map<string, number>();
  for (const b of books) bookCount.set(codeKey(b.where), (bookCount.get(codeKey(b.where)) ?? 0) + 1);

  // Every class to show: this term's list, plus any class that has books but isn't offered this term.
  const spring = new Map(courses.map((c) => [c.code, c]));
  const extra = [...bookCount.keys()].filter((code) => !spring.has(code)).map((code) => ({ code, title: "", subject: subjectOf(code) }));
  const allClasses = [...courses, ...extra];

  const subjects = [...new Set(allClasses.map((c) => c.subject))]
    .map((code) => {
      const cls = allClasses.filter((c) => c.subject === code);
      return { code, name: subjectName(code), classes: cls.filter((c) => spring.has(c.code)).length, books: cls.reduce((n, c) => n + (bookCount.get(c.code) ?? 0), 0) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  // Subject search: matches the code ("ECON", "ec") or any word of the name ("econ", "computer sci").
  const query = q.trim().toLowerCase();
  const matches = (code: string, name: string) => !query || code.toLowerCase().startsWith(query) || name.toLowerCase().includes(query);
  const shownSubjects = subjects.filter((s) => matches(s.code, s.name));
  const matchedCodes = new Set(shownSubjects.map((s) => s.code));
  const searchBooks = query ? books.filter((b) => matchedCodes.has(subjectOf(b.where))) : [];
  const subjectBooks = subject ? books.filter((b) => subjectOf(b.where) === subject) : [];
  const grid = "mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

  const crumb = "inline-flex h-9 items-center rounded-full px-1 text-[16px] font-medium outline-none hover:underline focus-visible:outline-2 focus-visible:outline-km-ink";
  const here = course ? spring.get(course) : null;
  const classBooks = course ? books.filter((b) => codeKey(b.where) === course) : [];

  return (
    <section aria-labelledby="books-h" className="mt-8">
      {/* Where you are, and a quick way to jump to a class */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Books" className="flex min-w-0 flex-wrap items-center gap-1 text-km-text-3">
          {subject ? (
            <button type="button" onClick={() => onPick(null, null)} className={crumb}>
              All subjects
            </button>
          ) : (
            <span className="px-1 text-[16px] font-medium text-km-ink">All subjects</span>
          )}
          {subject ? (
            <>
              <ChevronRight className="size-4" aria-hidden="true" />
              {course ? (
                <button type="button" onClick={() => onPick(subject, null)} className={crumb}>
                  {subjectName(subject)}
                </button>
              ) : (
                <span className="px-1 text-[16px] font-medium text-km-ink">{subjectName(subject)}</span>
              )}
            </>
          ) : null}
          {course ? (
            <>
              <ChevronRight className="size-4" aria-hidden="true" />
              <span className="px-1 text-[16px] font-medium text-km-ink">{course}</span>
            </>
          ) : null}
        </nav>
        <div className="w-full sm:w-[380px]">
          <ClassSearch onAdd={(code) => onPick(subjectOf(code), code)} placeholder="Jump to a class: ECON 102, Calculus…" />
        </div>
      </div>

      {!subject ? (
        <>
          <h1 id="books-h" className="mt-8 font-km-display text-[28px] font-bold leading-9 tracking-[-0.02em] sm:text-[32px]">
            Pick a subject
          </h1>
          <p className="text-[16px] text-km-text-3">
            {term} · {subjects.length} subjects · {books.length} books for sale
          </p>

          <div className="relative mt-5 max-w-[560px]">
            <label htmlFor="subject-search" className="sr-only">
              Search subjects
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-km-text-3" aria-hidden="true" />
            <input
              id="subject-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a subject: Economics, Biology, MATH…"
              autoComplete="off"
              className="h-12 w-full rounded-full border border-km-line bg-white pl-12 pr-12 text-[16px] outline-none placeholder:text-km-text-3 focus:border-km-button focus:ring-4 focus:ring-km-fill-strong [&::-webkit-search-cancel-button]:hidden"
            />
            {q ? (
              <button
                type="button"
                aria-label="Clear subject search"
                onClick={() => setQ("")}
                className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-km-text-3 outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {query && !shownSubjects.length ? (
            <div className="mt-6 rounded-km-panel bg-km-fill px-6 py-10 text-center">
              <p className="font-km-display text-[20px] font-bold">No subject matches &ldquo;{q.trim()}&rdquo;</p>
              <p className="mt-1 text-[16px] text-km-text-2">Try the department name, like Economics, or its code, like ECON.</p>
            </div>
          ) : null}

          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6" aria-label="Subjects">
            {shownSubjects.map((s) => (
              <li key={s.code}>
                <button
                  type="button"
                  onClick={() => onPick(s.code, null)}
                  style={{ background: tintOf(s.code) }}
                  className="flex h-[132px] w-full flex-col justify-between rounded-km-panel p-4 text-left outline-none transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
                >
                  <span>
                    <span className="block font-km-display text-[24px] font-bold leading-7 tracking-[-0.01em]">{s.code}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[14px] leading-5 text-km-text-2">{s.name}</span>
                  </span>
                  <span className="text-[13px] text-km-text-3">
                    {s.classes} class{s.classes === 1 ? "" : "es"}
                    {s.books ? <span className="font-medium text-km-green"> · {s.books} book{s.books === 1 ? "" : "s"}</span> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {query && shownSubjects.length ? (
            <section aria-labelledby="search-books-h" className="mt-10">
              <h2 id="search-books-h" className="font-km-display text-[22px] font-bold leading-8">
                {searchBooks.length
                  ? `${searchBooks.length} book${searchBooks.length === 1 ? "" : "s"} for sale in ${shownSubjects.length === 1 ? shownSubjects[0].name : `${shownSubjects.length} subjects`}`
                  : `No books for sale in ${shownSubjects.length === 1 ? shownSubjects[0].name : "these subjects"} yet`}
              </h2>
              {searchBooks.length ? <div className={grid}>{searchBooks.map((b, i) => card(b, i))}</div> : null}
            </section>
          ) : null}
        </>
      ) : !course ? (
        <>
          <h1 id="books-h" className="mt-8 font-km-display text-[28px] font-bold leading-9 tracking-[-0.02em] sm:text-[32px]">
            {subjectName(subject)}
          </h1>
          <p className="text-[16px] text-km-text-3">
            {subjectBooks.length ? `${subjectBooks.length} book${subjectBooks.length === 1 ? "" : "s"} for sale` : "No books for sale yet"}
          </p>
          {subjectBooks.length ? <div className={grid}>{subjectBooks.map((b, i) => card(b, i))}</div> : null}

          <h2 className="mt-10 font-km-display text-[22px] font-bold leading-8">{subjectBooks.length ? "Or pick your class" : "Pick your class"}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {allClasses
              .filter((c) => c.subject === subject)
              .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
              .map((c) => {
                const n = bookCount.get(c.code) ?? 0;
                const offered = spring.has(c.code);
                return (
                  <li key={c.code}>
                    <button
                      type="button"
                      onClick={() => onPick(subject, c.code)}
                      className="flex h-[148px] w-full flex-col justify-between rounded-km-panel border border-km-line bg-white p-4 text-left outline-none transition-colors hover:border-km-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
                    >
                      <span>
                        <span className="block text-[18px] font-bold leading-6">{c.code}</span>
                        <span className="mt-1 line-clamp-2 block text-[14px] leading-5 text-km-text-2">{offered ? c.title : `Not offered in ${term}`}</span>
                      </span>
                      <span
                        className={`inline-flex h-7 w-fit items-center rounded-full px-2.5 text-[13px] font-medium ${n ? "bg-km-green text-white" : "bg-km-fill text-km-text-3"}`}
                      >
                        {n ? `${n} book${n === 1 ? "" : "s"}` : "No books yet"}
                      </span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </>
      ) : (
        <>
          <h1 id="books-h" className="mt-8 font-km-display text-[28px] font-bold leading-9 tracking-[-0.02em] sm:text-[32px]">
            {course}
            {here ? <span className="font-normal text-km-text-3"> · {here.title}</span> : null}
          </h1>
          <p className="text-[16px] text-km-text-3">
            {classBooks.length ? `${classBooks.length} book${classBooks.length === 1 ? "" : "s"} for sale` : "No books for sale yet"}
          </p>

          <WatchBar code={course} my={my} hasBooks={classBooks.length > 0} others={showSample ? sampleOthersWanting(course) : 0} />

          {classBooks.length ? (
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {classBooks.map((b, i) => card(b, i))}
            </div>
          ) : (
            <div className="mt-6 rounded-km-panel bg-km-fill px-6 py-10 text-center">
              <p className="font-km-display text-[20px] font-bold">Nobody has listed a book for {course} yet.</p>
              <p className="mx-auto mt-2 max-w-[440px] text-[16px] text-km-text-2">
                Tap &ldquo;Notify me&rdquo; and we&rsquo;ll tell you when one is listed. Took this class already? Sell your copy.
              </p>
              <Link href="/sell/new" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[16px] font-medium outline-none hover:bg-km-fill-strong focus-visible:outline-2 focus-visible:outline-km-ink">
                <PenLine className="size-4" aria-hidden="true" />
                List a book for {course}
              </Link>
            </div>
          )}
          {showSample ? <p className="mt-6 text-[12px] text-km-text-3">Prototype: &ldquo;need a book&rdquo; counts are sample numbers, and notifications aren&rsquo;t sent yet.</p> : null}
        </>
      )}
    </section>
  );
}
