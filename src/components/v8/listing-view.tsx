"use client";

import { ArrowLeft, Gavel, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, currentPrice, minNextBid } from "@/components/seller/seller-data";
import { categoryNames } from "@/lib/market/filters";
import { nextChange } from "@/lib/market/next-change";

import { BidBox } from "./bid-box";
import { ListingGallery } from "./listing-gallery";
import { RatePrompt } from "./rate-prompt";
import { SellerRow } from "./seller-row";
import { ui } from "./ui";

// One listing (docs/feature-inventory.md 4.2, docs/theme-spec-v8.md 5.13), laid out like the Canva mockup
// (2026-11-07): photo on the left; category line, title, big price, one grey details line, the seller, bids
// (auctions), then one black button and a quiet line under it.
// Used by the full page (/listings/[id]) and by the pop-up over the buying page (`modal`).
export function ListingView({ id, modal = false }: { id: string; modal?: boolean }) {
  const { now, listings, threads, openThread, view, signedIn } = useMarket();
  const { isBlocked, unblock } = useProfiles();
  const router = useRouter();
  const [error, setError] = useState("");
  const item = now === null ? undefined : listings.find((l) => l.id === id);
  const others = !!item && item.sellerId !== ME;

  // A buyer opened the listing: count the view once (docs/mvp.md 4.4 listing_viewed).
  useEffect(() => {
    if (others) view(id);
  }, [others, id, view]);

  const pad = modal ? "px-4 sm:px-6" : "";

  if (now === null) {
    return (
      <div aria-hidden="true" className={`grid gap-8 pb-8 md:grid-cols-2 ${pad} ${modal ? "" : "pt-8"} motion-safe:animate-[km-pulse_1.2s_ease-in-out_infinite]`}>
        <div className="aspect-square rounded-km-input bg-km-skeleton" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 rounded-full bg-km-skeleton" />
          <div className="h-5 w-1/3 rounded-full bg-km-skeleton" />
          <div className="h-4 w-1/2 rounded-full bg-km-skeleton" />
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className={`py-16 text-center ${pad}`}>
        <p className={ui.h3}>This listing isn&rsquo;t up anymore.</p>
        <Link href="/" className={`mt-4 ${ui.secondaryPill}`}>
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
  const free = item.status === "free";
  const sold = item.status === "sold";
  const auction = item.format === "auction" && item.status === "active";
  const change = nextChange(item, price, now);
  const bids = item.bids.length;
  const formId = `bid-${item.id}`;

  const first = item.sellerName.split(" ")[0];
  const draft =
    item.status === "sold"
      ? `Hi ${first}! When works for pickup?`
      : free
        ? `Hi ${first}! I'd love to claim your ${item.title}. When can I pick it up?`
        : auction
          ? `Hi ${first}! Quick question about your ${item.title}: `
          : `Hi ${first}! I'd like to buy your ${item.title} for $${price}. When works for pickup?`;
  const message = async () => {
    if (!signedIn) return router.push(`/login?next=${encodeURIComponent(`/listings/${item.id}`)}`);
    const t = await openThread(item.id);
    // A new conversation opens with a ready-to-send first message in the box; nothing is sent until they press Enter.
    if (t) router.push(thread?.messages.length ? `/messages/${t}` : `/messages/${t}?draft=${encodeURIComponent(draft)}`);
    else setError("That conversation couldn't be opened. Try again.");
  };

  // Simpler layout from the Canva mockup (2026-11-07): a small category line on top, a big price, one plain grey
  // line of details, a compact seller row, then one black button with a single quiet line under it.
  const topLine = `${categoryNames[item.category]} · ${item.where}`;
  const detail = [item.condition, auction ? change?.long : null].filter(Boolean).join(" · ");

  // The one block at the bottom: a line of context, secondary actions, and the black bar.
  let note = "";
  let pay = false; // show "Pay cash or Venmo at pickup" under the button
  let secondary: ReactNode = null;
  let primary: ReactNode = null;
  if (blocked) {
    note = `You blocked ${item.sellerName}, so you can't message or bid.`;
    secondary = (
      <button type="button" onClick={() => unblock(sellerId)} className={ui.textLink}>
        Unblock {item.sellerName.split(" ")[0]}
      </button>
    );
  } else if (mine) {
    note = "This is your listing. This is how buyers see it.";
    secondary = (
      <Link href="/sell" className={ui.textLink}>
        Your listings
      </Link>
    );
    primary = !sold ? (
      <Link href={`/sell/${item.id}/edit`} className={ui.primaryBar}>
        <Pencil className="size-5" aria-hidden="true" />
        Edit listing
      </Link>
    ) : null;
  } else if (sold) {
    note =
      item.soldTo === ME
        ? `${item.soldFor ? `You got this for $${item.soldFor}.` : "You picked this up for free."} Message the seller about pickup if you haven't yet.`
        : "This item has sold.";
    primary =
      item.soldTo === ME || thread ? (
        <button type="button" onClick={message} className={ui.primaryBar}>
          {thread ? "Open your messages" : "Message seller"}
        </button>
      ) : null;
  } else if (auction) {
    secondary = (
      <button type="button" onClick={message} className={ui.textLink}>
        {thread ? "Open your messages" : "Ask the seller a question"}
      </button>
    );
    primary = (
      <button type="submit" form={formId} className={ui.primaryBar}>
        <Gavel className="size-5" aria-hidden="true" />
        Place bid · ${minNextBid(item)}
      </button>
    );
  } else {
    if (free) note = "Free. Message the seller to set up pickup.";
    else pay = true;
    primary = (
      <button type="button" onClick={message} className={ui.primaryBar}>
        {thread ? "Open your messages" : free ? "Claim it free" : "Message seller"}
      </button>
    );
  }

  return (
    <div className={modal ? "" : "mx-auto max-w-[1440px] pt-4 sm:pt-6"}>
      {modal ? null : (
        <Link href="/" className={ui.backLink}>
          <ArrowLeft className="size-5" aria-hidden="true" />
          All listings
        </Link>
      )}

      <div className={`grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12 ${pad} ${modal ? "pb-6" : "mt-4 pb-10"}`}>
        <div className="md:sticky md:top-20 md:self-start">
          <ListingGallery photos={item.photos} title={item.title} category={item.category} />
        </div>

        <div className="min-w-0 md:pt-2">
          <p className="text-[14px] font-medium uppercase tracking-[0.04em] text-km-text-3">{topLine}</p>
          <h1 className={`mt-2 ${ui.h1}`}>{item.title}</h1>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5">
            {free ? (
              <span className="font-km-display text-[32px] font-bold leading-9 text-km-green">Free</span>
            ) : sold ? (
              <span className="font-km-display text-[32px] font-bold leading-9">{item.soldFor ? `Sold for $${item.soldFor}` : "Given away"}</span>
            ) : (
              <span className="font-km-display text-[32px] font-bold leading-9 tabular-nums">${price}</span>
            )}
            {auction ? (
              <span className="text-[16px] text-km-text-3">{bids ? `current bid · ${bids} bid${bids === 1 ? "" : "s"}` : "starting bid"}</span>
            ) : item.status === "active" && item.startPrice > price ? (
              <span className="text-[20px] tabular-nums text-km-text-3">
                <span className="sr-only">originally ${item.startPrice}</span>
                <s aria-hidden="true">${item.startPrice}</s>
              </span>
            ) : null}
          </p>
          {detail ? <p className="mt-2 text-[16px] text-km-text-3">{detail}</p> : null}
          {item.description ? <p className="mt-4 whitespace-pre-line text-[16px] leading-6 text-km-text-2">{item.description}</p> : null}

          <div className={`mt-6 ${ui.divider}`} />

          <div className="mt-4">
            {mine ? (
              <p className="py-2 text-[16px]">
                Sold by <span className="font-medium">you</span> ·{" "}
                <Link href="/u/me" className={ui.textLink}>
                  See your profile
                </Link>
              </p>
            ) : (
              <SellerRow id={sellerId} />
            )}
          </div>

          {auction && !blocked && !mine ? (
            <div className="mt-6">
              <BidBox item={item} now={now} formId={formId} />
            </div>
          ) : null}
          {sold ? (
            <div className="mt-6">
              <RatePrompt saleId={item.id} />
            </div>
          ) : null}

          {error ? (
            <p role="alert" className={`mt-4 ${ui.error}`}>
              {error}
            </p>
          ) : null}
          {primary ? (
            <div className="sticky bottom-0 z-10 -mx-4 mt-6 bg-white px-4 py-3 shadow-[0_-8px_16px_rgba(255,255,255,0.9)] sm:mx-0 sm:px-0 md:static md:py-0 md:shadow-none">
              {primary}
            </div>
          ) : null}
          {note || pay || secondary ? (
            <div className={`${primary ? "mt-3" : "mt-6"} space-y-2 text-center text-[14px] text-km-text-3`}>
              {pay ? <p>Pay cash or Venmo at pickup</p> : null}
              {note ? <p>{note}</p> : null}
              {secondary ? <p>{secondary}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
