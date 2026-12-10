"use client";

import { Bell, BellRing, Check, Hand } from "lucide-react";

import type { useMyClasses } from "@/components/market/use-my-classes";

// "Notify me" and "I need this book" for one class, with how many students need a book for it.
export function WatchBar({ code, my, hasBooks, others }: { code: string; my: ReturnType<typeof useMyClasses>; hasBooks: boolean; others: number }) {
  const notify = my.notify.includes(code);
  const need = my.need.includes(code);
  const pill = (on: boolean, onColor: string) =>
    `inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink ${
      on ? `${onColor} text-white` : "bg-km-fill hover:bg-km-fill-strong"
    }`;
  const wanting = others + (need ? 1 : 0);
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button type="button" aria-pressed={notify} onClick={() => my.toggleNotify(code)} className={pill(notify, "bg-km-button")}>
        {notify ? <BellRing className="size-4" aria-hidden="true" /> : <Bell className="size-4" aria-hidden="true" />}
        {notify ? "Notifying you" : hasBooks ? "Notify me of new books" : "Notify me"}
      </button>
      {hasBooks ? null : (
        <button type="button" aria-pressed={need} onClick={() => my.toggleNeed(code)} className={pill(need, "bg-km-green")}>
          {need ? <Check className="size-4" aria-hidden="true" /> : <Hand className="size-4" aria-hidden="true" />}
          {need ? "You need this" : "I need this book"}
        </button>
      )}
      {!hasBooks && wanting ? (
        <span className="text-[14px] text-km-text-3">
          {need ? (others ? `You and ${others} other${others === 1 ? "" : "s"} need a book` : "You need a book") : `${wanting} student${wanting === 1 ? "" : "s"} need a book`}
        </span>
      ) : null}
    </div>
  );
}
