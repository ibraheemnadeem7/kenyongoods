"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { lastAt, unreadIn, type Thread } from "@/components/market/thread-types";
import type { InboxTab } from "@/components/messages/inbox-tab";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { spanShort, type MarketListing } from "@/components/seller/seller-data";
import { V10Avatar } from "./v10-avatar";
import { lineOpen } from "@/lib/market/line";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";
import { V10LineTag } from "./v10-line-tag";

// The left pane of the v10 inbox (same contents as v8/thread-list.tsx): All / Buying / Selling tabs with unread
// counts, then one row per conversation, newest first: the other person's photo, name, Seller or Buyer, time, the
// last line and an unread dot, plus the place-in-line tag. Selling can switch to Line order (#1, #2… per item).
export function V10ThreadList({
  threads,
  listings,
  tab,
  activeId,
  now,
}: {
  threads: Thread[];
  listings: MarketListing[];
  tab: InboxTab;
  activeId: string | null;
  now: number;
}) {
  const base = useV10Base();
  const BASE = `${base}/messages`;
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
  const q = (k: InboxTab) => (k === "all" ? "" : `?tab=${k}`);
  const seg = (on: boolean) =>
    `flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-[0.8125rem] font-medium transition-colors ${on ? "bg-white text-zinc-900 shadow-xs" : "text-zinc-600 hover:text-zinc-900"} ${v.focus}`;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-200 p-3">
        <div role="group" aria-label="Conversations" className="flex h-9 items-center gap-0.5 rounded-lg bg-zinc-100 p-1">
          {(["all", "buying", "selling"] as InboxTab[]).map((k) => {
            const n = unreadFor(k);
            return (
              <button
                key={k}
                type="button"
                aria-pressed={tab === k}
                onClick={() => router.replace(`${activeId ? `${BASE}/${activeId}` : BASE}${q(k)}`)}
                className={seg(tab === k)}
              >
                {k[0].toUpperCase() + k.slice(1)}
                {n ? <span className="rounded-full bg-(--w-brand) px-1.5 text-[0.625rem] font-semibold leading-4 text-white">{n}</span> : null}
              </button>
            );
          })}
        </div>
      </div>
      {tab === "selling" && visible.length ? (
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2">
          <span className="min-w-0 truncate text-xs text-zinc-500">{lineOrder ? "#1 on top, per item" : "Newest first"}</span>
          <span role="group" aria-label="Order" className="flex h-8 shrink-0 items-center gap-0.5 rounded-lg bg-zinc-100 p-1">
            {(["newest", "line"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={order === k} onClick={() => setOrder(k)} className={seg(order === k).replace("h-7 flex-1", "h-6")}>
                {k === "newest" ? "Newest" : "Line order"}
              </button>
            ))}
          </span>
        </div>
      ) : null}
      {visible.length ? (
        <ul className="flex-1 overflow-y-auto">
          {visible.map((t) => {
            const l = listingOf(t);
            const last = t.messages[t.messages.length - 1];
            const unread = unreadIn(t);
            const on = t.id === activeId;
            return (
              <li key={t.id}>
                <Link
                  href={`${BASE}/${t.id}${q(tab)}`}
                  aria-current={on ? "true" : undefined}
                  className={`flex items-center gap-3 border-b border-zinc-100 px-3 py-3 transition-colors ${on ? "bg-zinc-100" : "hover:bg-zinc-50"} ${v.focus}`}
                >
                  <V10Avatar name={t.otherName} photo={person(t.role === "buying" && l ? sellerIdOf(l) : t.otherId).photo} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{t.otherName}</span>
                      <span className={v.badge}>{t.role === "buying" ? "Seller" : "Buyer"}</span>
                      <span className="ml-auto shrink-0 text-xs text-zinc-500">{spanShort(now - last.at)}</span>
                    </span>
                    {l ? <span className="sr-only">About {l.title}.</span> : <span className="block truncate text-xs text-zinc-500">Listing removed</span>}
                    {t.place && lineOpen(l) ? (
                      <span className="mt-1 flex [&>span]:h-5 [&>span]:text-[0.6875rem]">
                        <V10LineTag thread={t} title={t.role === "selling" ? l?.title : undefined} />
                      </span>
                    ) : null}
                    <span className={`mt-0.5 block truncate text-[0.8125rem] ${unread ? "font-medium text-zinc-900" : "text-zinc-500"}`}>
                      {last.from === "me" && !last.auto ? "You: " : ""}
                      {last.body}
                    </span>
                  </span>
                  {unread ? (
                    <span className="size-2 shrink-0 rounded-full bg-(--w-brand)">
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
          <p className="text-sm font-medium">No conversations yet.</p>
          <p className="mt-1 text-sm text-zinc-500">
            {tab === "selling" ? "When buyers message you about a listing, it shows up here." : "Message a seller from any listing to start one."}
          </p>
        </div>
      )}
    </div>
  );
}
