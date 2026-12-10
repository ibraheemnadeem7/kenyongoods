"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { lastAt, unreadIn, type Thread } from "@/components/market/thread-types";
import type { InboxTab } from "@/components/messages/inbox-tab";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { spanShort, type MarketListing } from "@/components/seller/seller-data";
import { lineOpen } from "@/lib/market/line";

import { Avatar } from "./avatar";
import { LineTag } from "./line-tag";
import { Segmented } from "./segmented";

// Left pane of the inbox (docs/feature-inventory.md 4.8): All / Buying / Selling with unread counts, then one row
// per conversation, newest first: the other person's profile photo (was the item photo until 2026-11-08), name and role, time, last line, unread dot (the item title only for screen readers).
// The open one is gray with a black bar on its left. Place in line (2026-12-09): each conversation about an item
// still for sale shows a tag ("#1 · Desk lamp" when selling, "You're #2 in line" when buying), and the Selling tab can
// switch from Newest to Line order: items with the newest activity first, and within each item #1, #2, #3.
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
  base?: string;
  locked?: boolean; // only `tab`, without the switch (inside the seller console)
}) {
  const router = useRouter();
  const { person } = useProfiles();
  const [order, setOrder] = useState<"newest" | "line">("newest");
  const lineOrder = tab === "selling" && order === "line";
  const listingOf = (t: Thread) => listings.find((x) => x.id === t.listingId);
  const placeOf = (t: Thread) => (t.place && lineOpen(listingOf(t)) ? t.place : 999);
  const newest = (id: string) => Math.max(...threads.filter((x) => x.listingId === id).map(lastAt));
  const visible = threads
    .filter((t) => t.messages.length && (tab === "all" || t.role === tab))
    .sort((a, b) =>
      lineOrder
        ? a.listingId === b.listingId
          ? placeOf(a) - placeOf(b)
          : newest(b.listingId) - newest(a.listingId) || a.listingId.localeCompare(b.listingId)
        : lastAt(b) - lastAt(a),
    );
  const unreadFor = (k: InboxTab) => threads.filter((t) => k === "all" || t.role === k).reduce((n, t) => n + unreadIn(t), 0);
  const q = (k: InboxTab) => (k === "all" || locked ? "" : `?tab=${k}`);

  return (
    <div className="flex h-full flex-col">
      {locked ? null : (
        <div className="border-b border-km-line p-3">
          <Segmented<InboxTab>
            label="Conversations"
            options={(["all", "buying", "selling"] as InboxTab[]).map((k) => ({ key: k, label: k[0].toUpperCase() + k.slice(1), count: unreadFor(k), badge: true }))}
            value={tab}
            onChange={(k) => router.replace(`${activeId ? `${base}/${activeId}` : base}${q(k)}`)}
          />
        </div>
      )}

      {tab === "selling" && visible.length ? (
        <div className="flex items-center justify-between gap-2 border-b border-km-line px-4 py-2">
          <span className="min-w-0 truncate text-[13px] text-km-text-3">{lineOrder ? "#1 on top, per item" : "Newest first"}</span>
          <span role="group" aria-label="Order" className="flex shrink-0 rounded-full bg-km-fill p-0.5">
            {(["newest", "line"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={order === k}
                onClick={() => setOrder(k)}
                className={`h-8 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold outline-none focus-visible:outline-2 focus-visible:outline-km-ink ${order === k ? "bg-white text-km-ink shadow-km-thumb" : "text-km-text-2"}`}
              >
                {k === "newest" ? "Newest" : "Line order"}
              </button>
            ))}
          </span>
        </div>
      ) : null}

      {visible.length ? (
        <ul className="flex-1 overflow-y-auto">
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
                  className={`relative flex items-center gap-3 border-b border-km-line px-4 py-3 outline-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-km-ink ${
                    on ? "bg-km-fill-strong before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-km-ink" : "hover:bg-km-fill"
                  }`}
                >
                  <Avatar name={t.otherName} photo={person(t.role === "buying" && l ? sellerIdOf(l) : t.otherId).photo} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[16px] font-medium">{t.otherName}</span>
                      <span className="inline-flex h-5 shrink-0 items-center rounded-km-badge bg-km-fill px-1.5 text-[12px] text-km-text-2">{t.role === "buying" ? "Seller" : "Buyer"}</span>
                      <span className="ml-auto shrink-0 text-[12px] text-km-text-3">{spanShort(now - last.at)}</span>
                    </span>
                    {/* The item is shown by its photo; its title is only read out (removed from view 2026-11-08), except in the line tag */}
                    {l ? <span className="sr-only">About {l.title}.</span> : <span className="block truncate text-[14px] text-km-text-3">Listing removed</span>}
                    {t.place && lineOpen(l) ? (
                      <span className="mt-1 flex">
                        <LineTag thread={t} title={t.role === "selling" ? l?.title : undefined} />
                      </span>
                    ) : null}
                    <span className={`mt-0.5 block truncate text-[14px] ${unread ? "font-medium text-km-ink" : "text-km-text-3"}`}>
                      {last.from === "me" && !last.auto ? "You: " : ""}
                      {last.body}
                    </span>
                  </span>
                  {unread ? (
                    <span className="size-2.5 shrink-0 rounded-full bg-km-green">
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
          <p className="text-[18px] font-medium">No conversations yet.</p>
          <p className="mt-1 text-[14px] text-km-text-3">{tab === "selling" ? "When buyers message you about a listing, it shows up here." : "Message a seller from any listing to start one."}</p>
        </div>
      )}
    </div>
  );
}
