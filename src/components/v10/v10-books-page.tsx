"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { useV9BookRequests } from "@/components/v9/use-v9-book-requests";
import { useV9Counts } from "@/components/v9/use-v9-counts";
import { subjectName, subjectOf } from "@/lib/market/book-subjects";

import { useV10Base } from "./use-v10-base";
import { V10Card } from "./v10-card";
import { V10ListingModal } from "./v10-listing-modal";
import { V10RequestForm } from "./v10-request-form";
import { V10RequestedBooks } from "./v10-requested-books";
import { v } from "./v10-ui";

const FIRST = 12;
const SUBJECTS = 6;
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const classCode = /^([a-z]{2,4})\s*(\d{2,3}[a-z]?)$/i;

// The Books page in the v10 look (/v2, 2026-12-09, docs/decisions.md): a quieter take on v9-books-v2.tsx with the
// same features, styled after the shadcn/ui blocks. Sidebar and top bar like sidebar-07; no visible title (2026-12-09):
// the search and subject tabs under it (on /v3 neither: its top bar has the subject picker and search, 2026-12-09), books for sale as bordered cards on the left; on the right "Have books from
// last semester? List a book" level with the search and the Requested books card under it. On phones: tabs for the three sections under
// the top bar, then the search, subject tabs, List a book, Requested books and the books. The sidebar and top bar
// come from the /v2 layout (v10-frame.tsx).
export function V10BooksPage() {
  const base = useV10Base();
  const { now, signedIn } = useMarket();
  const router = useRouter();
  const { books: all } = useV9Counts();
  const { requests, add, toggleNeed, remove, canUse, notReady } = useV9BookRequests();
  const [q, setQ] = useState("");
  // ?q= in the address (the /v3 subject picker and "Only in Books" search) fills the book search.
  const urlQ = useSearchParams().get("q") ?? "";
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow the address when a link changes it
    setQ(urlQ);
  }, [urlQ]);
  const [showAll, setShowAll] = useState(false);
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const t = now ?? 0;
  const query = q.trim();
  const books = all.filter((b) => b.status !== "sold");

  // A book matches its subject code ("econ"), subject name ("economics"), class ("ECON 101") or title.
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
  const list = showAll || query ? shown : shown.slice(0, FIRST);

  const counts = new Map<string, number>();
  for (const c of [...books.map((b) => b.where), ...(requests ?? []).map((r) => r.course ?? "")]) {
    const code = c.trim() ? subjectOf(c) : "";
    if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  const subjects = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, SUBJECTS)
    .map(([code]) => code);

  const m = query.match(classCode);
  const isSubject = !m && subjects.some((c) => c.toLowerCase() === query.toLowerCase() || subjectName(c).toLowerCase() === query.toLowerCase());
  const startCourse = m ? `${m[1].toUpperCase()} ${m[2].toUpperCase()}` : "";
  const startTitle = m || isSubject ? "" : query;

  // /v3 has no search or subject tabs here, so with the request form closed "For sale" starts the left column, level
  // with "Have books from last semester?".
  const bare = base === "" && !asking && !done;

  const openAsk = () => {
    if (!canUse) return router.push("/login?next=/v2");
    setAsking(true);
    setDone("");
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };
  const openListing = (id: string) => {
    if (!signedIn && process.env.NODE_ENV !== "development") router.push(`/login?next=${encodeURIComponent(`${base}/listings/${id}`)}`);
    else setOpen(id);
  };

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

  return (
    <>
      <h1 className="sr-only">Books</h1>
      {/* Two columns from 1024px: on the left the search, the subject tabs under it, the request form when open and
                the books for sale; on the right "Have books from last semester? List a book", level with the search, and
                the Requested books card under it. Phones: search, tabs, List a book, Requested books, books. */}
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className={`min-w-0 flex-col gap-3 lg:col-start-1 lg:row-start-1 ${bare ? "hidden" : "flex"}`}>
          {base === "" ? null : (
            <div>
              <div className="relative min-w-0">
                <label htmlFor="v10-book-search" className="sr-only">
                  Search books by subject, class or title
                </label>
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
                <input
                  id="v10-book-search"
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setDone("");
                  }}
                  placeholder="Subject, class or title (ECON 201)"
                  autoComplete="off"
                  className={`${v.input} pl-8 pr-8`}
                />
                {q ? (
                  <button
                    type="button"
                    aria-label="Clear book search"
                    onClick={() => setQ("")}
                    className={`${v.btn} ${v.ghost} absolute right-1 top-1/2 size-7 -translate-y-1/2 text-zinc-500`}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          )}
          {subjects.length && base !== "" ? (
            <div
              role="group"
              aria-label="Subjects"
              className="no-scrollbar flex h-9 max-w-full items-center gap-0.5 self-start overflow-x-auto rounded-lg bg-zinc-100 p-1"
            >
              {tab("All", !query, () => setQ(""))}
              {subjects.map((c) => tab(c, query.toLowerCase() === c.toLowerCase(), () => setQ(query.toLowerCase() === c.toLowerCase() ? "" : c)))}
            </div>
          ) : null}
          {asking || done ? (
            <div ref={formRef} className={`${v.card} scroll-mt-20 p-5`}>
              {asking ? (
                <>
                  <h2 className="text-base font-semibold">Request a book</h2>
                  <p className="mb-4 mt-1 text-sm text-zinc-500">Sellers see your request and can list the book for you.</p>
                  <V10RequestForm
                    key={query}
                    initialTitle={startTitle}
                    initialCourse={startCourse}
                    onCancel={() => setAsking(false)}
                    onSubmit={async (title, course, note) => {
                      const err = await add(title, course, note);
                      if (!err) {
                        setAsking(false);
                        setDone(`Requested “${title.trim()}”. It's under Requested books now.`);
                      }
                      return err;
                    }}
                  />
                </>
              ) : (
                <p role="status" className="text-sm font-medium text-zinc-900">
                  {done}
                </p>
              )}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {/* "Have books from last semester? List a book": one slim tinted line, the search's height and level with it. */}
          {/* On /v3 (2026-12-09) it's neutral, like the boxes around it: light grey with a thin border and a black
              button matching the top bar's Search; /v2 keeps the light purple strip and purple button. */}
          <div className={`flex h-9 items-center gap-3 rounded-md pl-3 pr-1 ${base === "" ? "border border-zinc-200 bg-zinc-50" : "bg-(--w-tint)"}`}>
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900">Have books from last semester?</p>
            <Link
              href={`${base}/sell/new`}
              className={`${v.btn} h-7 px-3 text-[0.8125rem] ${base === "" ? "bg-zinc-900 text-white shadow-xs hover:bg-zinc-800" : v.primary}`}
            >
              List a book
            </Link>
          </div>
          <V10RequestedBooks
            wanted={wanted}
            query={query}
            now={t}
            canUse={canUse}
            notReady={notReady}
            loading={requests === null}
            onRequest={openAsk}
            onToggle={toggleNeed}
            onRemove={remove}
          />
        </div>

        <section aria-labelledby="v10-sale-h" className={`min-w-0 lg:col-start-1 ${bare ? "lg:row-start-1" : "lg:row-start-2"}`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="v10-sale-h" className="text-base font-semibold">
              {query ? `For sale: “${query}”` : "For sale"}
            </h2>
            <p className="sr-only" aria-live="polite">
              {now === null ? "" : `${shown.length} book${shown.length === 1 ? "" : "s"}`}
            </p>
          </div>

          {now === null ? (
            <div className={`mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 ${base === "" ? "min-[90rem]:grid-cols-4" : "2xl:grid-cols-4"}`} aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-zinc-200">
                  <div className="aspect-[4/3] animate-pulse bg-zinc-100" />
                  <div className="space-y-2 p-3">
                    <div className="h-4 w-3/4 rounded bg-zinc-100" />
                    <div className="h-3 w-1/3 rounded bg-zinc-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : list.length ? (
            <div className={`mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 ${base === "" ? "min-[90rem]:grid-cols-4" : "2xl:grid-cols-4 min-[1900px]:grid-cols-5"}`}>
              {list.map((b, i) => (
                <V10Card key={b.id} item={b} now={t} onOpen={openListing} priority={i < 4} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
              <p className="text-sm font-medium">No books for sale{query ? ` for “${query}”` : ""} yet</p>
              <p className="mt-1 text-sm text-zinc-500">Request it and sellers will see it.</p>
              <button type="button" onClick={openAsk} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
                Request a book
              </button>
            </div>
          )}

          {!query && !showAll && shown.length > FIRST ? (
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={() => setShowAll(true)} className={`${v.btn} ${v.outline} ${v.md}`}>
                Show all {shown.length} books
              </button>
            </div>
          ) : null}
        </section>
      </div>

      {open ? <V10ListingModal id={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
