"use client";

import { BarChart3, ChevronLeft, LayoutList, MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMarket } from "@/components/market/market-store";
import { unreadIn } from "@/components/market/thread-types";
import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { Avatar } from "@/components/v8/avatar";

import { w } from "./v9-ui";
import { V9Wordmark } from "./v9-wordmark";

// The left column on the selling pages (/sell...), in the same build as the buying sidebar: wordmark, a tinted box
// with you and what you've earned (where the pickup box sits when buying), a big New listing button, then Listings,
// Messages from buyers and Dashboard, and a way back to buying. Hidden below 1024px; the v8 seller pills show there.
export function V9SellerSidebar() {
  const path = usePathname();
  const { now, listings, threads } = useMarket();
  const { ready, person } = useProfiles();
  const mine = listings.filter((l) => l.sellerId === ME);
  const loaded = now !== null;
  const unread = threads.filter((t) => t.role === "selling").reduce((n, t) => n + unreadIn(t), 0);
  const earned = mine.reduce((n, l) => n + (l.soldFor ?? 0), 0);
  const me = ready ? person(ME) : null;
  const onMessages = path.startsWith("/sell/messages");
  const onDashboard = path.startsWith("/sell/dashboard");
  const onNew = path.startsWith("/sell/new") || path.endsWith("/edit");

  const row = (on: boolean) =>
    `flex h-12 w-full items-center gap-3.5 rounded-xl px-3 text-left text-[17px] font-semibold transition-colors ${on ? "bg-(--w-brand) text-white" : "text-(--w-ink) hover:bg-(--w-tile)"} ${w.focus}`;
  const count = (n: number | undefined, on: boolean, badge = false) =>
    n === undefined ? null : badge && n ? (
      <span className={`ml-auto flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[13px] font-bold tabular-nums ${on ? "bg-white text-(--w-brand)" : "bg-(--w-price) text-white"}`}>{n}</span>
    ) : badge ? null : (
      <span className={`ml-auto text-[13px] font-medium tabular-nums ${on ? "text-white/80" : "text-(--w-muted)"}`}>{n}</span>
    );

  return (
    <nav aria-label="Selling" className="no-scrollbar sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col overflow-y-auto border-r border-(--w-line) bg-white px-4 pb-8 pt-6 lg:flex">
      <div className="px-1">
        <V9Wordmark />
      </div>

      <Link href="/u/me" className={`mt-5 flex items-center gap-3 rounded-xl bg-(--w-tint) px-3 py-2.5 transition-colors hover:bg-(--w-tint-strong) ${w.focus}`}>
        <Avatar name={me && me.name !== "You" ? me.name : ""} photo={me?.photo} size={40} />
        <span className="min-w-0">
          <span className="block text-[11px] font-bold uppercase tracking-[0.06em] text-(--w-brand)">Your shop</span>
          <span className="block truncate text-[19px] font-bold leading-6 tabular-nums text-(--w-brand)">{loaded ? `Earned $${earned}` : " "}</span>
        </span>
      </Link>

      <Link
        href="/sell/new"
        aria-current={onNew ? "page" : undefined}
        className={`mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-(--w-cta) text-[17px] font-bold text-white transition-colors hover:bg-(--w-cta-hover) ${w.focus}`}
      >
        <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
        New listing
      </Link>

      <ul className="mt-4 space-y-0.5">
        <li>
          <Link href="/sell" aria-current={!onMessages && !onDashboard && !onNew ? "page" : undefined} className={row(!onMessages && !onDashboard && !onNew)}>
            <LayoutList className="size-[22px]" aria-hidden="true" />
            Listings
            {count(loaded ? mine.length : undefined, !onMessages && !onDashboard && !onNew)}
          </Link>
        </li>
        <li>
          <Link href="/sell/messages" aria-current={onMessages ? "page" : undefined} className={row(onMessages)}>
            <MessageCircle className="size-[22px]" aria-hidden="true" />
            Messages
            {count(loaded ? unread : undefined, onMessages, true)}
          </Link>
        </li>
        <li>
          <Link href="/sell/dashboard" aria-current={onDashboard ? "page" : undefined} className={row(onDashboard)}>
            <BarChart3 className="size-[22px]" aria-hidden="true" />
            Dashboard
          </Link>
        </li>
      </ul>

      <div className="mx-1 my-4 border-t border-(--w-line)" />
      <Link href="/" className={row(false)}>
        <ChevronLeft className="size-[22px]" aria-hidden="true" />
        Back to buying
      </Link>
    </nav>
  );
}
