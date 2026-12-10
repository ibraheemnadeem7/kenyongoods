"use client";

import Link from "next/link";

import { SellerPhoto } from "../seller/seller-photo";
import { coverOf, spanShort, type MarketListing } from "../seller/seller-data";
import { lastAt, unreadIn, type Thread } from "../market/thread-types";
import type { InboxTab } from "./inbox-tab";

const tabs: { key: InboxTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "buying", label: "Buying" },
  { key: "selling", label: "Selling" },
];

// Left side of the inbox: All / Buying / Selling, then one row per conversation, newest first.
// A row shows the item, who it's with, the last message, and a dot when there's something unread.
export function ThreadList({
  threads,
  listings,
  tab,
  activeId,
  now,
  base = "/messages",
  locked = false,
}: {
  threads: Thread[];
  listings: MarketListing[];
  tab: InboxTab;
  activeId: string | null;
  now: number;
  base?: string; // where conversations open: /messages, or /sell/messages inside the seller console
  locked?: boolean; // show only `tab`, without the All / Buying / Selling switch
}) {
  const visible = threads
    .filter((t) => t.messages.length && (tab === "all" || t.role === tab))
    .sort((a, b) => lastAt(b) - lastAt(a));
  const unreadFor = (k: InboxTab) => threads.filter((t) => k === "all" || t.role === k).reduce((n, t) => n + unreadIn(t), 0);
  const q = (k: InboxTab) => (k === "all" || locked ? "" : `?tab=${k}`);

  return (
    <div className="flex min-h-0 flex-col">
      {locked ? null : (
        <nav aria-label="Conversations" className="flex gap-1 border-b border-black/[0.06] px-3 py-3">
          {tabs.map((t) => {
            const on = t.key === tab;
            const n = unreadFor(t.key);
            return (
              <Link
                key={t.key}
                href={`${activeId ? `${base}/${activeId}` : base}${q(t.key)}`}
                aria-current={on ? "page" : undefined}
                className={`flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum ${
                  on ? "bg-ink font-medium text-white" : "text-[#3f3a4b] hover:bg-[#f3f1ee] hover:text-ink"
                }`}
              >
                {t.label}
                {n ? (
                  <span className={`rounded-full px-1.5 text-[12px] font-semibold tabular-nums ${on ? "bg-white/20 text-white" : "bg-[#ede5ff] text-[#5b21b6]"}`}>
                    {n}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      )}

      {visible.length ? (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {visible.map((t) => {
            const l = listings.find((x) => x.id === t.listingId);
            const last = t.messages[t.messages.length - 1];
            const unread = unreadIn(t);
            const on = t.id === activeId;
            return (
              <li key={t.id}>
                <Link
                  href={`${base}/${t.id}${q(tab)}`}
                  aria-current={on ? "true" : undefined}
                  className={`flex items-center gap-3 border-b border-black/[0.05] px-4 py-3 outline-none transition-colors focus-visible:bg-[#f3f1ee] ${
                    on ? "bg-[#f4eeff]" : "hover:bg-[#f7f6f4]"
                  }`}
                >
                  <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-[#efece8]">
                    {l ? <SellerPhoto {...coverOf(l)} title={l.title} category={l.category} sizes="56px" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className={`truncate text-[15px] ${unread ? "font-semibold" : "font-medium"} text-ink`}>{t.otherName}</span>
                      <span className="shrink-0 text-[12px] text-[#5c566b]">{t.role === "buying" ? "Seller" : "Buyer"}</span>
                      <span className="ml-auto shrink-0 text-[12px] tabular-nums text-[#5c566b]">{spanShort(now - last.at)}</span>
                    </span>
                    <span className="block truncate text-[13px] text-[#5c566b]">{l?.title ?? "Listing removed"}</span>
                    <span className={`block truncate text-[14px] ${unread ? "font-medium text-ink" : "text-[#3f3a4b]"}`}>
                      {last.from === "me" ? "You: " : ""}
                      {last.body}
                    </span>
                  </span>
                  {unread ? (
                    <span className="size-2.5 shrink-0 rounded-full bg-plum">
                      <span className="sr-only">{unread} unread</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-ink">No conversations yet.</p>
          <p className="mt-1 text-[14px] text-[#5c566b]">
            {tab === "selling" ? "When buyers message you about a listing, it shows up here." : "Message a seller from any listing to start one."}
          </p>
        </div>
      )}
    </div>
  );
}
