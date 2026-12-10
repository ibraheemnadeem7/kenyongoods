"use client";

import { MessageCircle, Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode, RefObject } from "react";

import { useMarket } from "@/components/market/market-store";

import { V9AccountChip } from "./v9-account-chip";
import { w } from "./v9-ui";
import { V9Wordmark } from "./v9-wordmark";

export type V9MobileCat = { key: string; label: string; icon: string; on: boolean; onPick: () => void };

// The bar over the main column, like Weee!'s: row 1 is a big rounded search box with a round purple button (plus
// the Pickup near pill on phones), your account, the Sell button (purple outline, from 640px; phones have the
// floating Create a listing button) and the Messages pill: purple, or red with the unread count and a pink ring when there's anything unread.
// On the buying page the search filters as you type; elsewhere Enter opens the results there. Phones get the
// wordmark on top and the three sections as a sideways row under the search.
export function V9TopBar({
  email,
  query,
  onQuery,
  searchRef,
  pickup,
  mobileCats,
  onSubmit,
  onHome,
}: {
  email: string | null;
  query: string;
  onQuery: (q: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  pickup?: ReactNode; // phones: the Pickup near pill (the sidebar has the box from 1024px)
  mobileCats: V9MobileCat[];
  onSubmit?: () => void; // other pages: Enter opens the results on the buying page
  onHome?: () => void; // the buying page: the logo resets in place
}) {
  const { unread, signedIn } = useMarket();

  return (
    <header className="relative z-30 border-b border-(--w-line) bg-white lg:sticky lg:top-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-8 lg:flex-nowrap lg:py-4">
        <div className="lg:hidden">
          <V9Wordmark onHome={onHome} />
        </div>

        <div className="order-last flex w-full items-center gap-2 lg:order-none lg:max-w-[760px] lg:flex-1">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              searchRef.current?.blur();
              onSubmit?.();
            }}
            className="min-w-0 flex-1"
          >
            <label htmlFor="v9-search" className="sr-only">
              Search listings
            </label>
            <div className="relative">
              <input
                id="v9-search"
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => onQuery(e.target.value)}
                placeholder="Search for anything"
                autoComplete="off"
                className="h-12 w-full rounded-full border border-(--w-line) bg-white pl-5 pr-14 text-[16px] text-(--w-ink) shadow-[0_1px_2px_rgba(35,31,32,0.06)] outline-none placeholder:text-(--w-muted) focus:border-(--w-cta) focus:ring-4 focus:ring-(--w-tint)"
              />
              <button
                type="submit"
                aria-label="Search"
                className={`absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-(--w-brand) text-white hover:bg-(--w-brand-ink) ${w.focus}`}
              >
                <Search className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </form>
          {pickup ? <div className="lg:hidden">{pickup}</div> : null}
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          <V9AccountChip email={email} />
          <Link
            href="/sell"
            aria-label="Sell"
            className={`hidden h-11 items-center gap-1.5 rounded-full border-2 border-(--w-brand) bg-white pl-3 pr-4 text-[16px] font-bold text-(--w-brand) transition-colors hover:bg-(--w-tint) sm:inline-flex ${w.focus}`}
          >
            <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
            <span className="hidden sm:inline">Sell</span>
          </Link>
          {signedIn || process.env.NODE_ENV === "development" ? (
            <Link
              href="/messages"
              aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
              className={`inline-flex h-11 items-center gap-2 rounded-full pl-3 pr-4 text-[16px] font-bold text-white transition-colors ${unread ? "bg-(--w-price) ring-4 ring-(--w-price-tint) hover:bg-[#a50d26]" : "bg-(--w-brand) hover:bg-(--w-brand-ink)"} ${w.focus}`}
            >
              <MessageCircle className="size-5" strokeWidth={2.25} aria-hidden="true" />
              {unread ? (
                <span aria-hidden="true" className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-[14px] font-extrabold tabular-nums text-(--w-price)">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
              <span className="hidden sm:inline">Messages</span>
            </Link>
          ) : null}
        </div>
      </div>

      {mobileCats.length ? (
        <div className="flex gap-2 px-4 pb-3 lg:hidden" role="group" aria-label="Sections">
          {mobileCats.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={c.on}
              onClick={c.onPick}
              className={`flex w-[84px] shrink-0 flex-col items-center gap-1 rounded-xl py-1.5 text-[13px] font-semibold ${c.on ? "bg-(--w-tint) text-(--w-brand)" : "text-(--w-ink)"} ${w.focus}`}
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-(--w-tile)">
                <Image src={`/categories/${c.icon}.svg`} alt="" width={30} height={30} className="size-[30px]" unoptimized />
              </span>
              <span className="w-full truncate px-1 text-center">{c.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </header>
  );
}
