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
import { lineOpen, ordinal } from "@/lib/market/line";

import { Composer } from "./composer";
import { LineTag } from "./line-tag";
import { ListingPhoto } from "./listing-photo";
import { RatePrompt } from "./rate-prompt";
import { ui } from "./ui";

const day = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const time = (ms: number) => new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// One conversation (docs/feature-inventory.md 4.8): the item and the other person on top, messages grouped by day
// (yours black on the right, theirs gray on the left), and the reply box. Opening it marks it read. While the item
// is for sale, the header shows the place in line (sellers: "#2 · messaged 2nd of 4"; buyers: "You're #2 in line").
// Automatic notes (the item was sold) sit in the middle in gray, not as anyone's bubble.
export function ThreadView({ thread, listing, tab, now, base = "/messages", locked = false }: { thread: Thread; listing: MarketListing | undefined; tab: InboxTab; now: number; base?: string; locked?: boolean }) {
  const { send, markRead } = useMarket();
  const { isBlocked, unblock } = useProfiles();
  const end = useRef<HTMLDivElement>(null);
  // "Message seller" on a listing sends ?draft=: a first message waiting in the box, not sent.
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
      <div className="flex items-center gap-3 border-b border-km-line px-3 py-3 sm:px-4">
        <Link href={`${base}${tab === "all" || locked ? "" : `?tab=${tab}`}`} aria-label="Back to conversations" className="flex size-11 shrink-0 items-center justify-center rounded-full outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink lg:hidden">
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <span className="relative size-12 shrink-0 overflow-hidden rounded-km-input bg-km-fill">
          {listing ? <ListingPhoto {...coverOf(listing)} title={listing.title} category={listing.category} sizes="48px" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2">
            <Link href={`/u/${otherId}`} className={`truncate text-[16px] ${ui.textLink}`}>
              {thread.otherName}
            </Link>
            <span className="inline-flex h-5 shrink-0 items-center rounded-km-badge bg-km-fill px-1.5 text-[12px] text-km-text-2">{thread.role === "buying" ? "Seller" : "Buyer"}</span>
          </p>
          <p className="truncate text-[14px] text-km-text-3">
            {listing?.title ?? "This item"} · <span className="font-medium text-km-ink">{status}</span>
          </p>
          {thread.place && lineOpen(listing) ? (
            <p className="mt-1 flex min-w-0 items-center gap-2">
              <LineTag thread={thread} />
              {thread.role === "selling" && thread.lineSize ? (
                <span className="truncate text-[12px] text-km-text-3">
                  messaged {ordinal(thread.place)} of {thread.lineSize}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
        {listing ? (
          <span className="hidden sm:block">
            <Link href={`/listings/${listing.id}`} className={ui.secondaryPill}>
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
              if (m.auto) {
                return (
                  <li key={m.id}>
                    {newDay ? <p className="py-3 text-center text-[12px] font-medium text-km-text-3">{day(m.at)}</p> : null}
                    <p className="mx-auto max-w-sm rounded-full bg-km-fill px-4 py-2 text-center text-[13px] text-km-text-2">
                      {m.body.replace(/^Automatic note: (.)/, (_, c: string) => c.toUpperCase())} <span className="text-km-text-3">· Automatic · {time(m.at)}</span>
                    </p>
                  </li>
                );
              }
              return (
                <li key={m.id}>
                  {newDay ? <p className="py-3 text-center text-[12px] font-medium text-km-text-3">{day(m.at)}</p> : null}
                  <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[80%]">
                      <p className={`whitespace-pre-line break-words rounded-[18px] px-4 py-2 text-[16px] leading-6 ${mine ? "rounded-br-[4px] bg-km-button text-white" : "rounded-bl-[4px] bg-km-fill text-km-ink"}`}>
                        <span className="sr-only">{mine ? "You: " : `${thread.otherName}: `}</span>
                        {m.body}
                      </p>
                      <p className={`mt-1 text-[12px] text-km-text-3 ${mine ? "text-right" : ""}`}>{time(m.at)}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mx-auto max-w-sm py-8 text-center text-[16px] text-km-text-3">Say hi to {thread.otherName.split(" ")[0]}. Keep pickup on campus, and pay in person (cash or Venmo).</p>
        )}
        <div ref={end} />
      </div>

      {traded && listing ? (
        <div className="border-t border-km-line p-3">
          <RatePrompt saleId={listing.id} />
        </div>
      ) : null}
      {blocked ? (
        <p className="border-t border-km-line p-4 text-[14px] text-km-text-2">
          You blocked {thread.otherName}, so neither of you can send messages here.{" "}
          <button type="button" onClick={() => unblock(otherId)} className={ui.textLink}>
            Unblock
          </button>
        </p>
      ) : listing ? (
        <Composer onSend={(body) => send(thread.id, body)} starters={draft ? [] : starters} draft={draft} />
      ) : (
        <p className="border-t border-km-line p-4 text-[14px] text-km-text-2">This listing was taken down, so the conversation is closed.</p>
      )}
    </div>
  );
}
