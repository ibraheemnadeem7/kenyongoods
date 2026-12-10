"use client";

import { Ban, ChevronRight, Gavel, Link2, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { categoryNames } from "@/lib/market/filters";
import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { RatePrompt } from "../profile/rate-prompt";
import { ME, currentPrice, spanLong } from "../seller/seller-data";
import { V2BidPanel } from "./v2-bid-panel";
import { V2Facts } from "./v2-facts";
import { V2Gallery } from "./v2-gallery";
import { V2SellerRow } from "./v2-seller-row";
import { v2Button, v2Link, v2Sheet, v2Tag } from "./v2-ui";

// Design v2 listing page (2026-10-31). Same behavior as the v1 page (Message to buy, Make offer, Share, bidding, your
// own listing, sold, free, blocked), new layout: breadcrumb; on the left the 4:5 gallery with "From the seller" under
// it; on the right one sticky white panel with the category label (and Auction tag), title, price (with the start
// price struck and a green % off pill once it has dropped; for auctions a paper inset with the current bid and the
// countdown in mono purple), the actions, the ruled fact grid and the seller row. On phones the panel comes right
// after the photos and the description after the panel. No next-price-drop line (cut in v1 on request).
export function V2ListingDetail({ id }: { id: string }) {
  const { now, listings, threads, openThread, view, signedIn } = useMarket();
  const { isBlocked, unblock } = useProfiles();
  const router = useRouter();
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const item = now === null ? undefined : listings.find((l) => l.id === id);
  const others = !!item && item.sellerId !== ME;

  // A buyer opened the page: count the view once (docs/mvp.md 4.4 listing_viewed).
  useEffect(() => {
    if (others) view(id);
  }, [others, id, view]);

  if (now === null) {
    return (
      <div className="grid gap-8 pb-20 pt-12 md:grid-cols-[minmax(0,600px)_minmax(0,1fr)] md:gap-12" aria-hidden="true">
        <div className="aspect-[4/5] animate-pulse rounded-[12px] bg-(--gg-sunken)" />
        <div className="h-[420px] animate-pulse rounded-[12px] bg-(--gg-sunken)" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto mt-16 max-w-[560px] pb-20 text-center">
        <p className="text-[18px] font-semibold">This listing isn&rsquo;t up anymore.</p>
        <Link href="/design/v2" className={`mt-2 inline-flex text-[15px] ${v2Link}`}>
          See what&rsquo;s for sale
        </Link>
      </div>
    );
  }

  const mine = item.sellerId === ME;
  const sellerId = sellerIdOf(item);
  const blocked = !mine && isBlocked(sellerId);
  const thread = threads.find((t) => t.listingId === item.id && t.role === "buying");
  const price = currentPrice(item, now);
  const auction = item.format === "auction" && item.status === "active";
  const bids = item.bids.length;
  const hero = "text-[34px] font-semibold leading-10 tracking-[-0.02em] tabular-nums";

  const message = async () => {
    if (!signedIn) return router.push(`/login?next=${encodeURIComponent(`/design/v2/listings/${item.id}`)}`);
    const t = await openThread(item.id);
    if (t) router.push(`/messages/${t}`);
    else setError("That conversation couldn't be opened. Try again.");
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy the link. Copy it from the address bar instead.");
    }
  };

  return (
    <div className="pb-20 pt-5 sm:pt-6">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] text-(--gg-muted)">
        <Link href="/design/v2" className="hover:text-(--gg-ink) hover:underline">
          Home
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <Link href={`/design/v2?cat=${item.category}`} className="hover:text-(--gg-ink) hover:underline">
          {categoryNames[item.category]}
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-(--gg-ink)">{item.title}</span>
      </nav>

      <div className="mt-5 grid items-start gap-8 md:grid-cols-[minmax(0,600px)_minmax(0,1fr)] md:gap-x-10 lg:gap-x-12">
        <div className="md:col-start-1 md:row-start-1">
          <V2Gallery photos={item.photos} title={item.title} category={item.category} views={item.status !== "sold" ? item.views : 0} />
        </div>

        <aside className={`${v2Sheet} p-6 sm:p-7 md:sticky md:top-[100px] md:col-start-2 md:row-span-2 md:row-start-1`}>
          <p className="flex items-center gap-2.5">
            <span className="gg-label">{categoryNames[item.category]}</span>
            {auction ? (
              <span className={`${v2Tag} bg-(--gg-ink) text-white`}>
                <Gavel className="size-3" aria-hidden="true" />
                Auction
              </span>
            ) : null}
          </p>
          <h1 className="mt-2 text-[24px] font-semibold leading-8 tracking-[-0.015em] sm:text-[26px]">{item.title}</h1>

          {auction ? (
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 rounded-[8px] bg-(--gg-paper) p-4">
              <div>
                <p className="gg-label">{bids ? "Current bid" : "Starting bid"}</p>
                <p className="mt-1.5 flex items-baseline gap-2">
                  <span className={hero}>${price}</span>
                  <span className="text-[13px] text-(--gg-muted)">{bids ? `${bids} bid${bids === 1 ? "" : "s"}` : "No bids yet"}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="gg-label">Ends in</p>
                <p className="gg-mono mt-1.5 text-[20px] font-medium leading-[26px] text-(--gg-brand-ink)">{spanLong(item.endsAt - now)}</p>
              </div>
            </div>
          ) : (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              {item.status === "free" ? (
                <span className={`${hero} text-(--gg-free)`}>Free</span>
              ) : item.status === "sold" ? (
                <span className={hero}>{item.soldFor ? `Sold for $${item.soldFor}` : "Given away"}</span>
              ) : (
                <span className={hero}>${price}</span>
              )}
              {item.status === "active" && item.startPrice > price ? (
                <>
                  <span className="text-[18px] tabular-nums text-(--gg-muted)">
                    <span className="sr-only">originally ${item.startPrice}</span>
                    <s aria-hidden="true">${item.startPrice}</s>
                  </span>
                  <span className="inline-flex h-[26px] items-center rounded-full bg-(--gg-free-tint) px-[9px] text-[13px] font-semibold text-(--gg-free)">
                    {Math.round((1 - price / item.startPrice) * 100)}% off
                  </span>
                </>
              ) : null}
            </p>
          )}

          <div className="mt-5">
            {blocked ? (
              <div className="space-y-3">
                <p className="flex items-center gap-2 text-[15px]">
                  <Ban className="size-4 shrink-0" aria-hidden="true" />
                  You blocked {item.sellerName}, so you can&rsquo;t message or bid.
                </p>
                <button type="button" onClick={() => unblock(sellerId)} className={v2Button("secondary", "md", true)}>
                  Unblock {item.sellerName.split(" ")[0]}
                </button>
              </div>
            ) : mine ? (
              <div className="space-y-2">
                <p className="pb-1 text-[14px] text-(--gg-muted)">This is your listing. This is how buyers see it.</p>
                {item.status !== "sold" ? (
                  <Link href={`/sell/${item.id}/edit`} className={v2Button("primary", "md", true)}>
                    Edit listing
                  </Link>
                ) : null}
                <Link href="/design/v2/sell" className={v2Button("secondary", "md", true)}>
                  Your listings
                </Link>
              </div>
            ) : item.status === "sold" ? (
              <div className="space-y-3">
                <p className="text-[15px]">
                  {item.soldTo === ME ? (
                    <>
                      <span className="font-semibold">{item.soldFor ? `You got this for $${item.soldFor}.` : "You picked this up for free."}</span> Message the seller
                      about pickup if you haven&rsquo;t yet.
                    </>
                  ) : (
                    "This item has sold."
                  )}
                </p>
                {item.soldTo === ME || thread ? (
                  <button type="button" onClick={message} className={v2Button("primary", "md", true)}>
                    {thread ? "Open your messages" : "Message seller"}
                  </button>
                ) : null}
              </div>
            ) : auction ? (
              <>
                <V2BidPanel item={item} now={now} />
                <button type="button" onClick={message} className={`${v2Button("secondary", "md", true)} mt-4`}>
                  <MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  {thread ? "Open your messages" : "Ask the seller a question"}
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <button type="button" onClick={message} className={v2Button("primary", "md", true)}>
                  <MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  {thread ? "Open your messages" : item.status === "free" ? "Message to claim it" : "Message to buy"}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  {/* Offers happen in the conversation, so Make offer opens the same thread. */}
                  {item.status === "free" ? null : (
                    <button type="button" onClick={message} className={v2Button("secondary")}>
                      Make offer
                    </button>
                  )}
                  <button type="button" onClick={share} className={`${v2Button("secondary")} ${item.status === "free" ? "col-span-2" : ""}`}>
                    <Link2 className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    {copied ? "Link copied" : "Share"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {error ? (
            <p role="alert" className="mt-3 text-[14px] font-semibold text-(--gg-danger)">
              {error}
            </p>
          ) : null}

          {item.status === "sold" ? <RatePrompt saleId={item.id} className="mt-4" /> : null}

          <div className="mt-6">
            <V2Facts item={item} now={now} />
          </div>

          <div className="mt-5">
            {mine ? (
              <p className="text-[14px] text-(--gg-muted)">
                Sold by <span className="font-semibold text-(--gg-ink)">you</span> ·{" "}
                <Link href="/u/me" className={v2Link}>
                  See your profile
                </Link>
              </p>
            ) : (
              <V2SellerRow id={sellerId} />
            )}
          </div>
        </aside>

        {item.description ? (
          <section className="border-t border-(--gg-line) pt-6 md:col-start-1 md:row-start-2 md:mt-2">
            <h2 className="gg-label">From the seller</h2>
            <p className="mt-2.5 max-w-[62ch] whitespace-pre-line text-[16px] leading-[26px]">{item.description}</p>
          </section>
        ) : null}
      </div>
    </div>
  );
}
