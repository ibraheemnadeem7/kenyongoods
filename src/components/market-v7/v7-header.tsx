"use client";

import { Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { AccountMenu } from "../account/account-menu";
import { BuySellSwitch } from "../account/buy-sell-switch";
import { InboxLink } from "../app/inbox-link";
import { V7Logo } from "./v7-logo";

// v7 header. Row 1: logo, one search bar, Search button, the Buy | Sell switch, Messages and your account (or Sign in). Categories moved to the filter rail on the page (2026-10-17).
// (v4's "Shop by category" menu and the category dropdown inside the search bar were removed, so two
// controls can never disagree about the category.) The search box keeps whatever was searched, so it can be edited.
export function V7Header({
  email,
  query,
  onQuery,
  logo,
}: {
  email: string | null;
  query: string;
  onQuery: (q: string) => void;
  logo?: ReactNode; // a different logo (the /design/v1 preview); the kenyon market logo otherwise
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 md:flex-nowrap md:gap-x-5 md:py-4">
        {logo ?? <V7Logo />}

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!query) input.current?.focus();
            else input.current?.blur();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="order-last flex w-full items-center gap-3 md:order-none md:flex-1"
        >
          <div className="flex h-12 flex-1 items-center rounded-full bg-white ring-2 ring-ink focus-within:ring-plum">
            <Search className="ml-4 size-5 shrink-0 text-[#5c566b]" aria-hidden="true" />
            <label className="flex-1">
              <span className="sr-only">Search listings</span>
              <input
                ref={input}
                type="search"
                value={query}
                onChange={(e) => onQuery(e.target.value)}
                placeholder="Search for anything"
                className="h-12 w-full bg-transparent px-3 text-[16px] text-ink outline-none placeholder:text-[#5c566b]"
              />
            </label>
          </div>
          <button
            type="submit"
            className="hidden h-12 shrink-0 items-center rounded-full bg-plum px-9 text-[16px] font-semibold text-white transition-colors hover:bg-plum-hover sm:flex"
          >
            Search
          </button>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4 md:ml-0">
          <BuySellSwitch active="buy" />
          {/* Messages: signed in, or the npm run dev preview (where the signed-in pages open without sign-in). */}
          {email || process.env.NODE_ENV === "development" ? <InboxLink /> : null}
          {email ? (
            <AccountMenu email={email} />
          ) : (
            <Link
              href="/login"
              aria-label="Sign in"
              className="flex size-10 items-center justify-center rounded-full text-[15px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum sm:size-auto sm:h-10 sm:px-4 md:h-11"
            >
              <UserRound className="size-5 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}
        </div>
      </div>

      <div className="border-b border-black/[0.06]" />
    </header>
  );
}
