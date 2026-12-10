"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { RatePrompt } from "../profile/rate-prompt";
import { unreadIn, type Thread } from "../market/thread-types";
import { SellerPhoto } from "../seller/seller-photo";
import { ME, coverOf, currentPrice, type MarketListing } from "../seller/seller-data";
import type { InboxTab } from "./inbox-tab";
import { MessageComposer } from "./message-composer";

const day = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const time = (ms: number) => new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// One conversation: the item it's about at the top, the messages (yours on the right), and the reply box.
// Opening it marks it read.
export function ThreadView({
  thread,
  listing,
  tab,
  now,
  base = "/messages",
  locked = false,
}: {
  thread: Thread;
  listing: MarketListing | undefined;
  tab: InboxTab;
  now: number;
  base?: string;
  locked?: boolean;
}) {
  const { send, markRead } = useMarket();
  const { isBlocked, unblock } = useProfiles();
  const end = useRef<HTMLDivElement>(null);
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
  // The two of you traded this item: offer to rate each other here too.
  const traded =
    listing?.status === "sold" && !!listing.soldTo && (thread.role === "selling" ? listing.soldTo === otherId : listing.soldTo === ME);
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
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-black/[0.06] px-3 py-3 sm:px-4">
        <Link
          href={`${base}${tab === "all" || locked ? "" : `?tab=${tab}`}`}
          aria-label="Back to conversations"
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink outline-none hover:bg-[#f3f1ee] focus-visible:ring-2 focus-visible:ring-plum lg:hidden"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <span className="relative aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg bg-[#efece8]">
          {listing ? <SellerPhoto {...coverOf(listing)} title={listing.title} category={listing.category} sizes="56px" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-ink">
            <Link href={`/u/${otherId}`} className="underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum">
              {thread.otherName}
            </Link>
            <span className="ml-2 text-[13px] font-normal text-[#5c566b]">{thread.role === "buying" ? "Seller" : "Buyer"}</span>
          </p>
          <p className="truncate text-[13px] text-[#5c566b]">
            {listing?.title ?? "This item"} · <span className="tabular-nums">{status}</span>
          </p>
        </div>
        {listing ? (
          <Link
            href={`/listings/${listing.id}`}
            className="hidden h-9 shrink-0 items-center rounded-full px-3.5 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum sm:flex"
          >
            View listing
          </Link>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-[#fbfaf9] px-3 py-4 sm:px-5" aria-live="polite">
        {count ? (
          <ol className="space-y-2">
            {thread.messages.map((m, i) => {
              const prev = thread.messages[i - 1];
              const newDay = !prev || day(prev.at) !== day(m.at);
              const mine = m.from === "me";
              return (
                <li key={m.id}>
                  {newDay ? <p className="py-2 text-center text-[12px] font-medium text-[#5c566b]">{day(m.at)}</p> : null}
                  <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] sm:max-w-[70%]`}>
                      <p
                        className={`whitespace-pre-line break-words rounded-2xl px-3.5 py-2 text-[15px] leading-snug ${
                          mine ? "rounded-br-md bg-plum text-white" : "rounded-bl-md bg-white text-ink ring-1 ring-black/[0.08]"
                        }`}
                      >
                        <span className="sr-only">{mine ? "You: " : `${thread.otherName}: `}</span>
                        {m.body}
                      </p>
                      <p className={`mt-0.5 text-[11px] text-[#5c566b] ${mine ? "text-right" : ""}`}>{time(m.at)}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="pt-10 text-center text-[14px] text-[#5c566b]">
            Say hi to {thread.otherName}. Keep pickup on campus, and pay in person (cash or Venmo).
          </p>
        )}
        <div ref={end} />
      </div>

      {traded && listing ? (
        <div className="border-t border-black/[0.06] px-3 pt-3 sm:px-4">
          <RatePrompt saleId={listing.id} />
        </div>
      ) : null}
      {blocked ? (
        <p className="border-t border-black/[0.06] px-4 py-4 text-center text-[14px] text-[#5c566b]">
          You blocked {thread.otherName}, so neither of you can send messages here.{" "}
          <button type="button" onClick={() => unblock(otherId)} className="font-semibold text-plum underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum">
            Unblock
          </button>
        </p>
      ) : listing ? (
        <MessageComposer onSend={(body) => send(thread.id, body)} starters={starters} />
      ) : (
        <p className="border-t border-black/[0.06] px-4 py-4 text-center text-[14px] text-[#5c566b]">This listing was taken down, so the conversation is closed.</p>
      )}
    </div>
  );
}
