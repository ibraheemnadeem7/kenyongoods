"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { useMarket } from "../../market/market-store";
import { unreadIn, type Thread } from "../../market/thread-types";
import type { InboxTab } from "../../messages/inbox-tab";
import { sellerIdOf } from "../../profile/people";
import { useProfiles } from "../../profile/profile-store";
import { RatePrompt } from "../../profile/rate-prompt";
import { SellerPhoto } from "../../seller/seller-photo";
import { ME, coverOf, currentPrice, type MarketListing } from "../../seller/seller-data";
import { V1Composer } from "./v1-composer";

const day = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const time = (ms: number) => new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// Design v1 conversation (same behavior as ThreadView): the item at the top with a View listing button, the
// messages (yours in purple on the right, theirs in light gray on the left, no borders), and the reply box.
// Opening it marks it read. Listing links go to the v1 listing page; your own listing opens in the v1 seller view.
export function V1ThreadView({
  thread,
  listing,
  tab,
  now,
  base,
  locked = false,
}: {
  thread: Thread;
  listing: MarketListing | undefined;
  tab: InboxTab;
  now: number;
  base: string;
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
  const listingHref = listing ? (thread.role === "selling" ? `/design/v1/sell/${listing.id}` : `/design/v1/listings/${listing.id}`) : "";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-[#e6e6e6] px-3 py-3 sm:px-4">
        <Link
          href={`${base}${tab === "all" || locked ? "" : `?tab=${tab}`}`}
          aria-label="Back to conversations"
          className="flex size-10 shrink-0 items-center justify-center rounded-full outline-none hover:bg-[#f5f5f5] focus-visible:ring-2 focus-visible:ring-[#6D28D9] lg:hidden"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#f3f3f3]">
          {listing ? <SellerPhoto {...coverOf(listing)} title={listing.title} category={listing.category} sizes="48px" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-bold">
            <Link href={`/u/${otherId}`} className="outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#6D28D9]">
              {thread.otherName}
            </Link>
            <span className="ml-2 text-[13px] font-medium text-[#707070]">{thread.role === "buying" ? "Seller" : "Buyer"}</span>
          </p>
          <p className="truncate text-[13px] text-[#707070]">
            {listing?.title ?? "This item"} · <span className="font-semibold tabular-nums text-[#111111]">{status}</span>
          </p>
        </div>
        {listing ? (
          <Link
            href={listingHref}
            className="hidden h-10 shrink-0 items-center rounded-[4px] border border-[#111111] px-4 text-[14px] font-semibold outline-none transition-colors hover:bg-[#f5f5f5] focus-visible:ring-2 focus-visible:ring-[#6D28D9] sm:flex"
          >
            View listing
          </Link>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-white px-3 py-4 sm:px-5" aria-live="polite">
        {count ? (
          <ol className="space-y-1.5">
            {thread.messages.map((m, i) => {
              const prev = thread.messages[i - 1];
              const newDay = !prev || day(prev.at) !== day(m.at);
              const mine = m.from === "me";
              return (
                <li key={m.id}>
                  {newDay ? <p className="py-3 text-center text-[12px] font-semibold uppercase tracking-[0.06em] text-[#a3a3a3]">{day(m.at)}</p> : null}
                  <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[80%] sm:max-w-[70%]">
                      <p
                        className={`whitespace-pre-line break-words rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${
                          mine ? "rounded-br-[6px] bg-[#6D28D9] text-white" : "rounded-bl-[6px] bg-[#f1f1f1] text-[#111111]"
                        }`}
                      >
                        <span className="sr-only">{mine ? "You: " : `${thread.otherName}: `}</span>
                        {m.body}
                      </p>
                      <p className={`mt-1 px-1 text-[11px] text-[#8a8a8a] ${mine ? "text-right" : ""}`}>{time(m.at)}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="pt-10 text-center text-[14px] text-[#707070]">Say hi to {thread.otherName}. Keep pickup on campus, and pay in person (cash or Venmo).</p>
        )}
        <div ref={end} />
      </div>

      {traded && listing ? (
        <div className="border-t border-[#e6e6e6] px-3 pt-3 sm:px-4">
          <RatePrompt saleId={listing.id} />
        </div>
      ) : null}
      {blocked ? (
        <p className="border-t border-[#e6e6e6] px-4 py-4 text-center text-[14px] text-[#707070]">
          You blocked {thread.otherName}, so neither of you can send messages here.{" "}
          <button type="button" onClick={() => unblock(otherId)} className="font-semibold text-[#111111] underline underline-offset-4 outline-none hover:opacity-70 focus-visible:ring-2 focus-visible:ring-[#6D28D9]">
            Unblock
          </button>
        </p>
      ) : listing ? (
        <V1Composer onSend={(body) => send(thread.id, body)} starters={starters} />
      ) : (
        <p className="border-t border-[#e6e6e6] px-4 py-4 text-center text-[14px] text-[#707070]">This listing was taken down, so the conversation is closed.</p>
      )}
    </div>
  );
}
