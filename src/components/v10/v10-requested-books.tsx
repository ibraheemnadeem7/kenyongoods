"use client";

import { Check, ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { BookRequest } from "@/components/v9/use-v9-book-requests";
import { agoText } from "@/lib/market/impact";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";

const FIRST = 3; // requests shown before "Show all"

// The v10 "Requested books" card: a header with a short description and a "Request a book" button, then one row
// per request (title, class, how many want it, when, the note) with "Me too" and "I have it", or "Remove" for your
// own. "Show all N requests" in the footer when there are more than three.
export function V10RequestedBooks({
  wanted,
  query,
  now,
  canUse,
  notReady,
  loading,
  onRequest,
  onToggle,
  onRemove,
}: {
  wanted: BookRequest[];
  query: string;
  now: number;
  canUse: boolean;
  notReady: boolean;
  loading: boolean;
  onRequest: () => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const base = useV10Base();
  const [all, setAll] = useState(false);
  const list = all ? wanted : wanted.slice(0, FIRST);

  return (
    <section aria-labelledby="v10-req-h" className={v.card}>
      <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-4 py-3.5">
        <div className="min-w-0">
          <h2 id="v10-req-h" className="truncate text-sm font-semibold text-zinc-900">
            {query ? `Requested: “${query}”` : "Requested books"}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">Books students are looking for</p>
        </div>
        {canUse ? (
          <button type="button" onClick={onRequest} className={`${v.btn} ${v.outline} ${v.sm}`}>
            <Plus aria-hidden="true" />
            Request a book
          </button>
        ) : (
          <Link href="/login?next=/v2" className={`${v.btn} ${v.outline} ${v.sm}`}>
            <Plus aria-hidden="true" />
            Request a book
          </Link>
        )}
      </div>

      {notReady ? (
        <p className="px-4 py-6 text-center text-sm text-zinc-500">Requested books turn on once the database is updated.</p>
      ) : loading ? null : list.length ? (
        <ul className="divide-y divide-zinc-200">
          {list.map((r) => (
            <li key={r.id} className="px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900" title={r.title}>
                  {r.title}
                </p>
                {r.course ? <span className={v.badge}>{r.course}</span> : null}
              </div>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                {r.wants === 1 ? "1 student wants it" : `${r.wants} students want it`} · {agoText(r.at, now)}
                {r.note ? ` · ${r.note}` : ""}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                {r.mine ? (
                  <>
                    <span className="text-xs font-medium text-zinc-600">Your request</span>
                    <button type="button" onClick={() => onRemove(r.id)} className={`${v.btn} ${v.ghost} ml-auto h-7 px-2 text-xs text-zinc-600`}>
                      Remove
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      aria-pressed={r.needToo}
                      onClick={() => onToggle(r.id)}
                      className={`${v.btn} h-7 px-2.5 text-xs ${r.needToo ? "border border-(--w-brand) bg-(--w-brand) text-white" : v.outline}`}
                    >
                      {r.needToo ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
                      {r.needToo ? "You need it too" : "Me too"}
                    </button>
                    <Link href={`${base}/sell/new`} className={`${v.btn} ${v.ghost} h-7 px-2.5 text-xs text-zinc-700`}>
                      I have it
                    </Link>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-6 text-center text-sm text-zinc-500">{query ? "Nobody has asked for this yet." : "No requests yet."}</p>
      )}

      {wanted.length > FIRST && !notReady ? (
        <div className="border-t border-zinc-200 p-2">
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`${v.btn} ${v.ghost} h-8 w-full text-[0.8125rem] text-zinc-700`}>
            {all ? "Show fewer" : `Show all ${wanted.length} requests`}
            <ChevronDown className={`size-3.5 transition-transform ${all ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
