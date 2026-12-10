"use client";

import { MessageCircle, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { AccountMenu } from "../account/account-menu";
import { useMarket } from "../market/market-store";
import { V2Logo } from "./v2-logo";
import { v2Button, v2Focus, v2Segment, v2Track } from "./v2-ui";

// Design v2 header (2026-10-31): white bar with a hairline. Logo, one search field with the Search button inside it,
// a Buy | Sell segmented control, Messages with the unread count, and your account (or Sign in). Same items as v1.
// On the home page the search box filters as you type (query + onQuery); elsewhere it opens /design/v2?q=...
export function V2Header({
  email,
  active,
  query,
  onQuery,
}: {
  email: string | null;
  active: "buy" | "sell" | null;
  query?: string;
  onQuery?: (q: string) => void;
}) {
  const router = useRouter();
  const { unread } = useMarket();
  const input = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useState("");
  const value = onQuery ? (query ?? "") : own;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onQuery) {
      const q = own.trim();
      router.push(q ? `/design/v2?q=${encodeURIComponent(q)}` : "/design/v2");
      return;
    }
    if (!value) input.current?.focus();
    else input.current?.blur();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-(--gg-line) bg-(--gg-surface)">
      <div className="mx-auto flex max-w-[1264px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-8 md:h-[76px] md:flex-nowrap md:gap-x-7 md:py-0">
        <V2Logo />

        <form
          role="search"
          onSubmit={submit}
          className="order-last flex h-[46px] w-full items-center rounded-[8px] bg-(--gg-sunken) pl-3.5 pr-1 text-(--gg-muted) transition-shadow focus-within:bg-(--gg-surface) focus-within:shadow-[inset_0_0_0_1px_var(--gg-brand),0_0_0_3px_var(--gg-brand-tint)] md:order-none md:max-w-[600px] md:flex-1"
        >
          <Search className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <label className="min-w-0 flex-1">
            <span className="sr-only">Search listings</span>
            <input
              ref={input}
              type="search"
              value={value}
              onChange={(e) => (onQuery ? onQuery(e.target.value) : setOwn(e.target.value))}
              placeholder="Search for anything"
              className="h-[46px] w-full bg-transparent px-2.5 text-[15px] text-(--gg-ink) outline-none placeholder:text-(--gg-muted)"
            />
          </label>
          <button type="submit" className={`${v2Button("primary", "sm")} h-[38px] rounded-[6px] px-[18px]`}>
            Search
          </button>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3.5">
          <nav aria-label="Buy or sell" className={v2Track}>
            <Link href="/design/v2" aria-current={active === "buy" ? "page" : undefined} className={v2Segment(active === "buy")}>
              Buy
            </Link>
            <Link href="/design/v2/sell" aria-current={active === "sell" ? "page" : undefined} className={v2Segment(active === "sell")}>
              Sell
            </Link>
          </nav>
          {/* Messages: signed in, or the npm run dev preview (where the signed-in pages open without sign-in). */}
          {email || process.env.NODE_ENV === "development" ? (
            <Link
              href="/messages"
              aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
              className={`relative flex size-10 items-center justify-center rounded-[8px] text-(--gg-ink-2) transition-colors hover:bg-(--gg-sunken) hover:text-(--gg-ink) ${v2Focus}`}
            >
              <MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {unread ? (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--gg-brand) px-[5px] font-(family-name:--gg-mono) text-[11px] font-medium text-white ring-2 ring-(--gg-surface)"
                >
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </Link>
          ) : null}
          {email ? (
            <AccountMenu email={email} />
          ) : (
            <Link href="/login" className={v2Button("secondary", "sm")}>
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
