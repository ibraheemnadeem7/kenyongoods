"use client";

import { Ban, ChevronRight, Gavel } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { categoryNames } from "@/lib/market/filters";
import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { RatePrompt } from "../profile/rate-prompt";
import { ME, currentPrice, spanLong } from "../seller/seller-data";
import { V1BidPanel } from "./v1-bid-panel";
import { V1Facts } from "./v1-facts";
import { V1Gallery } from "./v1-gallery";
import { V1SellerRow } from "./v1-seller-row";
import { v1Divider, v1Font, v1Primary, v1Secondary } from "./v1-ui";

// Design v1 listing page (2026-10-30, concepts A and C on the Canva board). Same behavior as /listings/[id]
// (Message seller, bidding, your own listing, sold, free, blocked), Depop styling: breadcrumb, a square photo with
// thumbnails, then on the right a small category label, a lighter title, the price as the hero (with a "% off" pill once it has
// dropped; views sit on the photo), a 2 x 2 grid of fact tiles (condition, pickup,
// payment, listed), square black buttons, the seller's description and the seller row. No next-price-drop line (cut on request).
export function V1ListingDetail({ id }: { id: string }) {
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
      <div className={`grid gap-10 pt-8 md:grid-cols-2 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] ${v1Font}`} aria-hidden="true">
        <div className="aspect-square animate-pulse rounded-2xl bg-[#f3f3f3]" />
        <div className="h-96 animate-pulse rounded-[4px] bg-[#f3f3f3]" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className={`mx-auto mt-16 max-w-[560px] text-center ${v1Font}`}>
        <p className="text-[18px] font-bold text-[#111111]">This listing isn&rsquo;t up anymore.</p>
        <Link href="/design/v1" className="mt-2 inline-flex text-[15px] font-semibold text-[#111111] underline underline-offset-4 hover:opacity-70">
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

  const message = async () => {
    if (!signedIn) return router.push(`/login?next=${encodeURIComponent(`/design/v1/listings/${item.id}`)}`);
    const t = await openThread(item.id);
    if (t) router.push(`/design/v1/messages/${t}`);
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
    <div className={`pt-5 text-[#111111] sm:pt-7 ${v1Font}`}>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[14px] text-[#707070]">
        <Link href="/design/v1" className="hover:text-[#111111] hover:underline">
          Home
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <Link href={`/design/v1?cat=${item.category}`} className="hover:text-[#111111] hover:underline">
          {categoryNames[item.category]}
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-[#111111]">{item.title}</span>
      </nav>

      <div className="mt-4 grid items-start gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-14">
        <div className="w-full max-w-[520px] md:sticky md:top-28">
          <V1Gallery photos={item.photos} title={item.title} category={item.category} views={item.status !== "sold" ? item.views : 0} />
        </div>

        <div className="lg:max-w-[520px]">
          {/* Category label, then a lighter title, then the price as the hero (2026-10-30 hierarchy pass). */}
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#707070]">
            {categoryNames[item.category]}
            {auction ? (
              <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#111111] px-1.5 py-0.5 text-[11px] tracking-[0.04em] text-white">
                <Gavel className="size-3" aria-hidden="true" />
                Auction
              </span>
            ) : null}
          </p>
          <h1 className="mt-1.5 text-[22px] font-semibold leading-snug tracking-[-0.01em] sm:text-[24px]">{item.title}</h1>

          {auction ? (
            <div className="mt-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-[#707070]">{bids ? "Current bid" : "Starting bid"}</p>
                <p className="flex items-baseline gap-2">
                  <span className="text-[34px] font-bold leading-tight tabular-nums tracking-[-0.02em]">${price}</span>
                  <span className="text-[14px] text-[#707070]">{bids ? `${bids} bid${bids === 1 ? "" : "s"}` : "No bids yet"}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-medium text-[#707070]">Ends in</p>
                <p className="text-[18px] font-bold text-[#6D28D9]">{spanLong(item.endsAt - now)}</p>
              </div>
            </div>
          ) : (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              {item.status === "free" ? (
                <span className="text-[34px] font-bold leading-tight tracking-[-0.02em] text-[#1b6b43]">Free</span>
              ) : item.status === "sold" ? (
                <span className="text-[34px] font-bold leading-tight tabular-nums tracking-[-0.02em]">{item.soldFor ? `Sold for $${item.soldFor}` : "Given away"}</span>
              ) : (
                <span className="text-[34px] font-bold leading-tight tabular-nums tracking-[-0.02em]">${price}</span>
              )}
              {item.status === "active" && item.startPrice > price ? (
                <>
                  <span className="text-[20px] font-medium tabular-nums text-[#a3a3a3]">
                    <span className="sr-only">originally ${item.startPrice}</span>
                    <s aria-hidden="true">${item.startPrice}</s>
                  </span>
                  <span className="rounded-full bg-[#e6f4ec] px-2.5 py-1 text-[13px] font-bold text-[#1b6b43]">
                    {Math.round((1 - price / item.startPrice) * 100)}% off
                  </span>
                </>
              ) : null}
            </p>
          )}

          <div className="mt-5">
            <V1Facts item={item} now={now} />
          </div>

          <div className="mt-6">
            {blocked ? (
              <div className="space-y-3">
                <p className="flex items-center gap-2 text-[15px]">
                  <Ban className="size-4 shrink-0" aria-hidden="true" />
                  You blocked {item.sellerName}, so you can&rsquo;t message or bid.
                </p>
                <button type="button" onClick={() => unblock(sellerId)} className={v1Secondary}>
                  Unblock {item.sellerName.split(" ")[0]}
                </button>
              </div>
            ) : mine ? (
              <div className="space-y-2">
                <p className="pb-1 text-[14px] text-[#707070]">This is your listing. This is how buyers see it.</p>
                {item.status !== "sold" ? (
                  <Link href={`/sell/${item.id}/edit`} className={v1Primary}>
                    Edit listing
                  </Link>
                ) : null}
                <Link href="/sell" className={v1Secondary}>
                  Your listings
                </Link>
              </div>
            ) : item.status === "sold" ? (
              <div className="space-y-3">
                <p className="text-[15px]">
                  {item.soldTo === ME ? (
                    <>
                      <span className="font-semibold">{item.soldFor ? `You got this for $${item.soldFor}.` : "You picked this up for free."}</span> Message the seller about pickup if you haven&rsquo;t yet.
                    </>
                  ) : (
                    "This item has sold."
                  )}
                </p>
                {item.soldTo === ME || thread ? (
                  <button type="button" onClick={message} className={v1Primary}>
                    {thread ? "Open your messages" : "Message seller"}
                  </button>
                ) : null}
              </div>
            ) : auction ? (
              <>
                <V1BidPanel item={item} now={now} />
                <button type="button" onClick={message} className={`${v1Secondary} mt-4`}>
                  {thread ? "Open your messages" : "Ask the seller a question"}
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <button type="button" onClick={message} className={v1Primary}>
                  {thread ? "Open your messages" : item.status === "free" ? "Message to claim it" : "Message to buy"}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  {/* Offers happen in the conversation, so Make offer opens the same thread. */}
                  {item.status === "free" ? null : (
                    <button type="button" onClick={message} className={v1Secondary}>
                      Make offer
                    </button>
                  )}
                  <button type="button" onClick={share} className={`${v1Secondary} ${item.status === "free" ? "col-span-2" : ""}`}>
                    {copied ? "Link copied" : "Share"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {error ? (
            <p role="alert" className="mt-3 text-[14px] font-semibold text-[#b42318]">
              {error}
            </p>
          ) : null}

          {item.status === "sold" ? <RatePrompt saleId={item.id} className="mt-4" /> : null}


          {item.description ? (
            <section className={`mt-6 py-5 ${v1Divider}`}>
              <h2 className="sr-only">From the seller</h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed">{item.description}</p>
            </section>
          ) : null}

          <div className={`py-5 ${item.description ? "" : "mt-6"} ${v1Divider}`}>
            {mine ? (
              <p className="text-[14px] text-[#707070]">
                Sold by <span className="font-semibold text-[#111111]">you</span> ·{" "}
                <Link href="/u/me" className="font-semibold text-[#111111] underline underline-offset-2 hover:opacity-70">
                  See your profile
                </Link>
              </p>
            ) : (
              <V1SellerRow id={sellerId} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
