"use client";

import { LayoutDashboard, List, MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMarket } from "../../market/market-store";
import { unreadIn } from "../../market/thread-types";
import { ME } from "../../seller/seller-data";
import { v2Button, v2Focus } from "../v2-ui";

// Design v2 seller sidebar (2026-10-31; replaces v1's big round section buttons): New listing on top, then Listings
// (with your count), Messages (unread count on the Selling side) and Dashboard. The picked row is a raised white
// sheet. On narrow screens it sits above the list as one row. Messages, Dashboard and New listing open the current
// pages (/sell/messages, /sell/dashboard, /sell/new) until they get a v2 design.
export function V2SellNav() {
  const path = usePathname();
  const { now, listings, threads } = useMarket();
  const ready = now !== null;
  const mine = listings.filter((l) => l.sellerId === ME).length;
  const unread = threads.filter((t) => t.role === "selling").reduce((n, t) => n + unreadIn(t), 0);

  const row = (on: boolean) =>
    `flex h-[42px] shrink-0 items-center gap-2.5 rounded-[8px] px-3 text-[15px] transition-colors ${v2Focus} ${
      on
        ? "bg-(--gg-surface) font-semibold text-(--gg-ink) shadow-[var(--gg-shadow-sm),inset_0_0_0_1px_var(--gg-line)]"
        : "font-medium text-(--gg-ink-2) hover:bg-(--gg-sunken) hover:text-(--gg-ink)"
    }`;
  const icon = "size-[18px] shrink-0";

  return (
    <aside className="lg:sticky lg:top-[108px] lg:self-start">
      <Link href="/sell/new" className={v2Button("primary", "md", true)}>
        <Plus className="size-[18px]" strokeWidth={2.25} aria-hidden="true" />
        New listing
      </Link>
      <nav aria-label="Selling" className="mt-4 flex gap-1 overflow-x-auto lg:mt-5 lg:grid lg:gap-0.5 lg:overflow-visible">
        <Link href="/design/v2/sell" aria-current={path === "/design/v2/sell" ? "page" : undefined} className={row(path === "/design/v2/sell")}>
          <List className={icon} strokeWidth={1.75} aria-hidden="true" />
          Listings
          {ready ? <span className="gg-mono ml-auto pl-2 text-[12px] font-normal text-(--gg-muted)">{mine}</span> : null}
        </Link>
        <Link href="/sell/messages" className={row(false)}>
          <MessageCircle className={icon} strokeWidth={1.75} aria-hidden="true" />
          Messages
          {ready && unread ? (
            <span className="gg-mono ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--gg-brand) px-[5px] text-[11px] font-medium text-white">
              {unread}
              <span className="sr-only"> unread</span>
            </span>
          ) : null}
        </Link>
        <Link href="/sell/dashboard" className={row(false)}>
          <LayoutDashboard className={icon} strokeWidth={1.75} aria-hidden="true" />
          Dashboard
        </Link>
      </nav>
      <p className="mt-6 hidden border-t border-(--gg-line) pt-4 text-[13px] text-(--gg-muted) lg:block">Prices update every night at 3:00 a.m.</p>
    </aside>
  );
}
