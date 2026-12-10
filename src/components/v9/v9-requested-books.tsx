"use client";

import { Check, Plus } from "lucide-react";
import Link from "next/link";

import { agoText } from "@/lib/market/impact";

import type { BookRequest } from "./use-v9-book-requests";
import { w } from "./v9-ui";

// "Requested books": books students asked for that nobody has listed. Compact cards (2026-11-30), so the books
// for sale show on the same screen: the class, when and how many want it, the title and note on one line each. Others can say "I need this too"; anyone who has it
// can list it. Your own requests say so and can be removed. The most wanted come first.
export function V9RequestedBooks({
  requests,
  now,
  onNeed,
  onRemove,
  title = "Requested books",
}: {
  requests: BookRequest[];
  now: number;
  onNeed: (id: string) => void;
  onRemove: (id: string) => void;
  title?: string;
}) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label={title}>
      {requests.map((r) => (
        <li key={r.id} className="flex min-w-0 flex-col rounded-2xl border border-(--w-line) bg-white px-4 py-3">
          <p className="flex min-w-0 items-center gap-2 text-[13px] text-(--w-muted)">
            {r.course ? <span className={`${w.capsTag} shrink-0 bg-(--w-tint) text-(--w-brand)`}>{r.course}</span> : null}
            <span className="truncate">
              {agoText(r.at, now)} · {r.wants === 1 ? "1 wants it" : `${r.wants} want it`}
            </span>
          </p>
          <p className="mt-1.5 truncate text-[16px] font-semibold leading-6" title={r.note ? `${r.title} (${r.note})` : r.title}>
            {r.title}
          </p>
          {r.note ? <p className="truncate text-[13px] text-(--w-muted)">{r.note}</p> : null}
          <div className="mt-auto flex items-center gap-2 pt-2.5">
            {r.mine ? (
              <>
                <span className={`${w.capsTag} bg-(--w-free-tint) text-(--w-free)`}>Your request</span>
                <button
                  type="button"
                  onClick={() => onRemove(r.id)}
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
                  onClick={() => onNeed(r.id)}
                  className={`${w.chip} h-8 px-3 text-[13px] ${r.needToo ? "border-(--w-free) bg-(--w-free-tint) text-(--w-free)" : w.chipOff}`}
                >
                  {r.needToo ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
                  {r.needToo ? "You need this too" : "I need this too"}
                </button>
                <Link href="/sell/new" className={`ml-auto shrink-0 rounded-md text-[14px] font-semibold text-(--w-link) hover:underline ${w.focus}`}>
                  Have it? List it
                </Link>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
