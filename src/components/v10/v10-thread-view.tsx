"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { unreadIn, type Thread } from "@/components/market/thread-types";
import type { InboxTab } from "@/components/messages/inbox-tab";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, coverOf, currentPrice, type MarketListing } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { lineOpen, ordinal } from "@/lib/market/line";

import { useV10Base } from "./use-v10-base";
import { V10Composer } from "./v10-composer";
import { v } from "./v10-ui";
import { V10LineTag } from "./v10-line-tag";
import { V10RatePrompt } from "./v10-rate-prompt";

const day = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const time = (ms: number) => new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// One conversation in the v10 look (same contents as v8/thread-view.tsx): the item and the other person on top with
// the place in line, messages grouped by day (yours purple on the right, theirs grey on the left, automatic notes in
// the middle), the rating prompt after a sale, and the reply box. Opening it marks it read.
export function V10ThreadView({ thread, listing, tab, now }: { thread: Thread; listing: MarketListing | undefined; tab: InboxTab; now: number }) {
  const base = useV10Base();
  const { send, markRead } = useMarket();
  const { isBlocked, unblock } = useProfiles();
  const end = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    const u = new URL(window.location.href);
    const d = u.searchParams.get("draft");
    if (!d) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address after mount
    setDraft(d);
    u.searchParams.delete("draft");
    window.history.replaceState(null, "", `${u.pathname}${u.search}`);
  }, []);

  const unread = unreadIn(thread);
  const count = thread.messages.length;
  useEffect(() => {
    if (unread) markRead(thread.id);
  }, [unread, thread.id, markRead]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [count, thread.id]);

  const otherId = thread.role === "buying" && listing ? sellerIdOf(listing) : thread.otherId;
  const blocked = isBlocked(otherId);
  const traded = listing?.status === "sold" && !!listing.soldTo && (thread.role === "selling" ? listing.soldTo === otherId : listing.soldTo === ME);
  const price = listing ? currentPrice(listing, now) : 0;
  const status = !listing
    ? "Listing removed"
    : listing.status === "sold"
      ? listing.soldFor
        ? `Sold for $${listing.soldFor}`
        : "Given away"
      : listing.status === "free"
        ? "Free"
        : listing.format === "auction"
          ? `$${price} current bid`
          : `$${price}`;
  const starters =
    thread.role === "buying" && !count
      ? listing?.format === "auction"
        ? ["Hi! Can I see it before bidding?", "When does pickup work for you?"]
        : ["Hi! Is this still available?", "Can I pick it up today?", "Would you take a bit less?"]
      : [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-zinc-200 px-3 py-2.5 sm:px-4">
        <Link
          href={`${base}/messages${tab === "all" ? "" : `?tab=${tab}`}`}
          aria-label="Back to conversations"
          className={`${v.btn} ${v.ghost} size-9 lg:hidden`}
        >
          <ArrowLeft aria-hidden="true" />
        </Link>
        <span className="relative size-10 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100">
          {listing ? <ListingPhoto {...coverOf(listing)} title={listing.title} category={listing.category} sizes="40px" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2">
            <Link href={`${base}/u/${otherId}`} className={`truncate rounded-sm text-sm font-medium hover:underline ${v.focus}`}>
              {thread.otherName}
            </Link>
            <span className={v.badge}>{thread.role === "buying" ? "Seller" : "Buyer"}</span>
          </p>
          <p className="truncate text-xs text-zinc-500">
            {listing?.title ?? "This item"} · <span className="font-medium text-zinc-900">{status}</span>
          </p>
          {thread.place && lineOpen(listing) ? (
            <p className="mt-1 flex min-w-0 items-center gap-2 [&>span:first-child]:h-5 [&>span:first-child]:text-[0.6875rem]">
              <V10LineTag thread={thread} />
              {thread.role === "selling" && thread.lineSize ? (
                <span className="truncate text-xs text-zinc-500">
                  messaged {ordinal(thread.place)} of {thread.lineSize}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
        {listing ? (
          <span className="hidden shrink-0 sm:block">
            <Link href={`${base}/listings/${listing.id}`} className={`${v.btn} ${v.outline} ${v.sm}`}>
              View listing
            </Link>
          </span>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {count ? (
          <ol className="space-y-2">
            {thread.messages.map((m, i) => {
              const prev = thread.messages[i - 1];
              const newDay = !prev || day(prev.at) !== day(m.at);
              const mine = m.from === "me";
              const dayLine = newDay ? <p className="py-3 text-center text-xs font-medium text-zinc-500">{day(m.at)}</p> : null;
              if (m.auto) {
                return (
                  <li key={m.id}>
                    {dayLine}
                    <p className="mx-auto max-w-sm rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-center text-xs text-zinc-600">
                      {m.body.replace(/^Automatic note: (.)/, (_, c: string) => c.toUpperCase())}{" "}
                      <span className="text-zinc-400">· Automatic · {time(m.at)}</span>
                    </p>
                  </li>
                );
              }
              return (
                <li key={m.id}>
                  {dayLine}
                  <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[80%]">
                      <p
                        className={`whitespace-pre-line break-words rounded-lg px-3 py-2 text-sm leading-6 ${mine ? "bg-(--w-brand) text-white" : "border border-zinc-200 bg-zinc-100 text-zinc-900"}`}
                      >
                        <span className="sr-only">{mine ? "You: " : `${thread.otherName}: `}</span>
                        {m.body}
                      </p>
                      <p className={`mt-1 text-[0.6875rem] text-zinc-500 ${mine ? "text-right" : ""}`}>{time(m.at)}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mx-auto max-w-sm py-8 text-center text-sm text-zinc-500">
            Say hi to {thread.otherName.split(" ")[0]}. Keep pickup on campus, and pay in person (cash or Venmo).
          </p>
        )}
        <div ref={end} />
      </div>

      {traded && listing ? (
        <div className="border-t border-zinc-200 p-3">
          <V10RatePrompt saleId={listing.id} />
        </div>
      ) : null}
      {blocked ? (
        <p className="border-t border-zinc-200 p-4 text-sm text-zinc-600">
          You blocked {thread.otherName}, so neither of you can send messages here.{" "}
          <button type="button" onClick={() => unblock(otherId)} className={`rounded-sm font-medium underline underline-offset-4 ${v.focus}`}>
            Unblock
          </button>
        </p>
      ) : listing ? (
        <V10Composer onSend={(body) => send(thread.id, body)} starters={draft ? [] : starters} draft={draft} />
      ) : (
        <p className="border-t border-zinc-200 p-4 text-sm text-zinc-600">This listing was taken down, so the conversation is closed.</p>
      )}
    </div>
  );
}
