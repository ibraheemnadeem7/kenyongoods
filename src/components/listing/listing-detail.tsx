"use client";

import { ArrowLeft, Ban, MessageCircle, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useMarket } from "../market/market-store";
import { sellerIdOf } from "../profile/people";
import { useProfiles } from "../profile/profile-store";
import { RatePrompt } from "../profile/rate-prompt";
import { SellerCard } from "../profile/seller-card";
import { ME } from "../seller/seller-data";
import { BidPanel } from "./bid-panel";
import { ListingSummary } from "./listing-summary";
import { PhotoGallery } from "./photo-gallery";

const primary =
  "flex h-12 w-full items-center justify-center gap-2 rounded-full bg-plum px-6 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2";
const secondary =
  "flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[16px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum";

// /listings/[id]: what a buyer sees. Buy now: the price and when it drops next, and Message seller.
// Auction: the current bid, when bidding ends, a bid box and the bid history, and Message seller.
// Your own listing: the same page, with Edit instead of the buyer actions.
export function ListingDetail({ id }: { id: string }) {
  const { now, listings, threads, openThread, view, signedIn } = useMarket();
  const { isBlocked, unblock } = useProfiles();
  const router = useRouter();
  const [error, setError] = useState("");
  const item = now === null ? undefined : listings.find((l) => l.id === id);
  const others = !!item && item.sellerId !== ME;

  // A buyer opened the page: count the view once (docs/mvp.md 4.4 listing_viewed).
  useEffect(() => {
    if (others) view(id);
  }, [others, id, view]);

  if (now === null) {
    return (
      <div className="grid gap-8 pt-8 lg:grid-cols-[1.25fr_1fr]" aria-hidden="true">
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-[#f7f6f4]" />
        <div className="h-80 animate-pulse rounded-2xl bg-[#f7f6f4]" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto mt-12 max-w-[640px] rounded-2xl bg-[#f7f6f4] px-6 py-12 text-center">
        <p className="text-[16px] font-medium text-ink">This listing isn&rsquo;t up anymore.</p>
        <Link href="/" className="mt-3 inline-flex text-[15px] font-semibold text-plum underline-offset-4 hover:underline">
          See what&rsquo;s for sale
        </Link>
      </div>
    );
  }

  const mine = item.sellerId === ME;
  const sellerId = sellerIdOf(item);
  const blocked = !mine && isBlocked(sellerId);
  const thread = threads.find((t) => t.listingId === item.id && t.role === "buying");
  const message = async () => {
    if (!signedIn) return router.push(`/login?next=${encodeURIComponent(`/listings/${item.id}`)}`);
    const thread = await openThread(item.id);
    if (thread) router.push(`/messages/${thread}`);
    else setError("That conversation couldn't be opened. Try again.");
  };

  return (
    <div className="pt-6 sm:pt-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All listings
      </Link>

      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
        <PhotoGallery photos={item.photos} title={item.title} category={item.category} />

        <div>
          <ListingSummary item={item} now={now} />

          <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-black/[0.09] sm:p-5">
            {blocked ? (
              <div className="space-y-3">
                <p className="flex items-center gap-2 text-[15px] text-ink">
                  <Ban className="size-4 shrink-0" aria-hidden="true" />
                  You blocked {item.sellerName}, so you can&rsquo;t message or bid.
                </p>
                <button type="button" onClick={() => unblock(sellerId)} className={secondary}>
                  Unblock {item.sellerName.split(" ")[0]}
                </button>
              </div>
            ) : mine ? (
              <div className="space-y-2">
                <p className="pb-1 text-[14px] text-[#5c566b]">This is your listing. This is how buyers see it.</p>
                {item.status !== "sold" ? (
                  <Link href={`/sell/${item.id}/edit`} className={primary}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit listing
                  </Link>
                ) : null}
                <Link href="/sell" className={secondary}>
                  Your listings
                </Link>
              </div>
            ) : item.status === "sold" ? (
              <div className="space-y-3">
                <p className="text-[15px] text-ink">
                  {item.soldTo === ME ? (
                    <>
                      <span className="font-semibold">{item.soldFor ? `You got this for $${item.soldFor}.` : "You picked this up for free."}</span> Message the seller about pickup if you haven&rsquo;t yet.
                    </>
                  ) : (
                    "This item has sold."
                  )}
                </p>
                {item.soldTo === ME || thread ? (
                  <button type="button" onClick={message} className={primary}>
                    <MessageCircle className="size-4" aria-hidden="true" />
                    {thread ? "Open your messages" : "Message seller"}
                  </button>
                ) : null}
              </div>
            ) : item.format === "auction" && item.status === "active" ? (
              <>
                <BidPanel item={item} now={now} />
                <button type="button" onClick={message} className={`${secondary} mt-4`}>
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {thread ? "Open your messages" : "Ask the seller a question"}
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <p className="pb-1 text-[14px] text-[#5c566b]">
                  {item.status === "free" ? "It's free. Message the seller to claim it." : "Message the seller to buy it and set up pickup. Pay in person (cash or Venmo)."}
                </p>
                <button type="button" onClick={message} className={primary}>
                  <MessageCircle className="size-4" aria-hidden="true" />
                  {thread ? "Open your messages" : "Message seller"}
                </button>
              </div>
            )}
          </div>

          {error ? (
            <p role="alert" className="mt-3 text-[14px] text-[#9f1c1c]">
              {error}
            </p>
          ) : null}

          {item.status === "sold" ? <RatePrompt saleId={item.id} className="mt-4" /> : null}

          {item.description ? (
            <section className="mt-6">
              <h2 className="text-[15px] font-semibold text-ink">From the seller</h2>
              <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-[#3f3a4b]">{item.description}</p>
            </section>
          ) : null}

          <div className="mt-6">
            {mine ? (
              <p className="text-[14px] text-[#5c566b]">
                Sold by <span className="font-medium text-ink">you</span> ·{" "}
                <Link href="/u/me" className="font-medium text-ink underline underline-offset-2 hover:text-plum">
                  See your profile
                </Link>
              </p>
            ) : (
              <SellerCard id={sellerId} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
