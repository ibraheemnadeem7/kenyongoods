"use client";

import Link from "next/link";

import { lastAt, unreadIn, type Thread } from "../../market/thread-types";
import type { InboxTab } from "../../messages/inbox-tab";
import { SellerPhoto } from "../../seller/seller-photo";
import { coverOf, spanShort, type MarketListing } from "../../seller/seller-data";

const tabs: { key: InboxTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "buying", label: "Buying" },
  { key: "selling", label: "Selling" },
];

// Design v1 conversation list (same data as ThreadList): All / Buying / Selling as small purple pills, then one row
// per conversation, newest first: the item's rounded photo, who it's with, the item, the last message, and a purple
// dot when something is unread.
export function V1ThreadList({
  threads,
  listings,
  tab,
  activeId,
  now,
  base,
  locked = false,
}: {
  threads: Thread[];
  listings: MarketListing[];
  tab: InboxTab;
  activeId: string | null;
  now: number;
  base: string;
  locked?: boolean;
}) {
  const visible = threads.filter((t) => t.messages.length && (tab === "all" || t.role === tab)).sort((a, b) => lastAt(b) - lastAt(a));
  const unreadFor = (k: InboxTab) => threads.filter((t) => k === "all" || t.role === k).reduce((n, t) => n + unreadIn(t), 0);
  const q = (k: InboxTab) => (k === "all" || locked ? "" : `?tab=${k}`);

  return (
    <div className="flex min-h-0 flex-col">
      {locked ? null : (
        <nav aria-label="Conversations" className="flex gap-2 border-b border-[#e6e6e6] px-4 py-3">
          {tabs.map((t) => {
            const on = t.key === tab;
            const n = unreadFor(t.key);
            return (
              <Link
                key={t.key}
                href={`${activeId ? `${base}/${activeId}` : base}${q(t.key)}`}
                aria-current={on ? "page" : undefined}
                className={`flex h-9 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                  on ? "bg-[#6D28D9] text-white" : "bg-[#f1eafd] text-[#6D28D9] hover:bg-[#e6dafb]"
                }`}
              >
                {t.label}
                {n ? <span className={`rounded-full px-1.5 text-[12px] font-bold tabular-nums ${on ? "bg-white text-[#6D28D9]" : "bg-[#6D28D9] text-white"}`}>{n}</span> : null}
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
                  className={`flex items-center gap-3 px-4 py-3 outline-none transition-colors focus-visible:bg-[#f5f5f5] ${on ? "bg-[#f5f5f5]" : "hover:bg-[#fafafa]"}`}
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3f3f3]">
                    {l ? <SellerPhoto {...coverOf(l)} title={l.title} category={l.category} sizes="56px" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className={`truncate text-[15px] ${unread ? "font-bold" : "font-semibold"}`}>{t.otherName}</span>
                      <span className="shrink-0 text-[12px] text-[#707070]">{t.role === "buying" ? "Seller" : "Buyer"}</span>
                      <span className="ml-auto shrink-0 text-[12px] tabular-nums text-[#707070]">{spanShort(now - last.at)}</span>
                    </span>
                    <span className="block truncate text-[13px] text-[#707070]">{l?.title ?? "Listing removed"}</span>
                    <span className={`block truncate text-[14px] ${unread ? "font-semibold text-[#111111]" : "text-[#444444]"}`}>
                      {last.from === "me" ? "You: " : ""}
                      {last.body}
                    </span>
                  </span>
                  {unread ? (
                    <span className="size-2.5 shrink-0 rounded-full bg-[#6D28D9]">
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
          <p className="text-[16px] font-bold">No conversations yet.</p>
          <p className="mt-1 text-[14px] text-[#707070]">
            {tab === "selling" ? "When buyers message you about a listing, it shows up here." : "Message a seller from any listing to start one."}
          </p>
        </div>
      )}
    </div>
  );
}
