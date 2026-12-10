"use client";

import { BadgeCheck, CalendarClock, Gavel, Leaf, MapPin, Pencil, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, coverOf, currentPrice, minNextBid } from "@/components/seller/seller-data";
import { Avatar } from "@/components/v8/avatar";
import { BidBox } from "@/components/v8/bid-box";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { categoryNames } from "@/lib/market/filters";
import { poundsOf } from "@/lib/market/impact";
import { lineOpen } from "@/lib/market/line";
import { nextChange } from "@/lib/market/next-change";

import { useV9Message } from "./use-v9-message";
import { w } from "./v9-ui";

// One listing, laid out like Weee!'s product pop-up (docs/feature-inventory.md 4.2): photo thumbnails down the left
// of a big photo, nothing under it, so the pop-up ends with the photo (2026-12-09); on the right the seller with their
// rating (opens their profile), the title in purple, a big price, a pickup line, one big rounded button, two small
// tags, a red line about what happens next, and "About this item" (the description, four lines then Read more)
// Used inside the pop-up (V9ListingModal) and on the full page (/listings/[id]); `onBack` is the way out.
// No related listings under it (removed 2026-11-29).
export function V9ListingDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { now, listings, threads, view } = useMarket();
  const { ready, person, summary, isBlocked, unblock } = useProfiles();
  const message = useV9Message();
  const [at, setAt] = useState(0);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  const item = now === null ? undefined : listings.find((l) => l.id === id);
  const others = !!item && item.sellerId !== ME;

  useEffect(() => {
    if (others) view(id);
  }, [others, id, view]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a different listing starts on its first photo
    setAt(0);
    setNote("");
    setBusy(false);
    setMore(false);
  }, [id]);

  // The loading and "not up anymore" states sit in the same place as the listing.
  const panel = (body: React.ReactNode) => body;

  if (now === null) return panel(<div className="h-[520px] animate-pulse bg-(--w-tile)" />);
  if (!item) {
    return panel(
      <div className="px-6 py-20 text-center">
        <p className="text-[22px] font-bold">This listing isn&rsquo;t up anymore.</p>
        <button
          type="button"
          onClick={onBack}
          className={`mt-5 inline-flex h-11 items-center rounded-full bg-(--w-tint) px-5 font-bold text-(--w-brand) ${w.focus}`}
        >
          Back to the market
        </button>
      </div>,
    );
  }

  const mine = item.sellerId === ME;
  const sellerId = sellerIdOf(item);
  const blocked = !mine && isBlocked(sellerId);
  const seller = ready ? person(sellerId) : null;
  const sum = ready ? summary(sellerId, "seller") : null;
  const thread = threads.find((t) => t.listingId === item.id && t.role === "buying");
  const price = currentPrice(item, now);
  const free = item.status === "free";
  const sold = item.status === "sold";
  const auction = item.format === "auction" && item.status === "active";
  const change = nextChange(item, price, now);
  const bids = item.bids.length;
  const formId = `v9-bid-${item.id}`;
  const photos = item.photos.length ? item.photos : [];
  const current = photos[Math.min(at, Math.max(0, photos.length - 1))];
  const book = item.category === "books";
  const first = (seller?.name ?? item.sellerName).split(" ")[0];

  const send = async () => {
    setBusy(true);
    const err = await message(item);
    if (err) {
      setNote(err);
      setBusy(false);
    }
  };

  let cta: React.ReactNode = null;
  if (mine)
    cta = !sold ? (
      <Link href={`/sell/${item.id}/edit`} className={w.cta}>
        <Pencil className="size-5" aria-hidden="true" />
        Edit listing
      </Link>
    ) : null;
  else if (blocked) cta = null;
  else if (sold)
    cta =
      item.soldTo === ME || thread ? (
        <button type="button" disabled={busy} onClick={send} className={w.cta}>
          {thread ? "Open your messages" : "Message seller"}
        </button>
      ) : null;
  else if (auction)
    cta = (
      <button type="submit" form={formId} className={w.cta}>
        <Gavel className="size-5" aria-hidden="true" />
        Place bid · ${minNextBid(item)}
      </button>
    );
  else
    cta = (
      <button type="button" disabled={busy} onClick={send} className={w.cta}>
        {thread ? "Open your messages" : free ? "Claim it free" : "Message seller"}
      </button>
    );

  const quiet = mine
    ? "This is your listing. This is how buyers see it."
    : blocked
      ? `You blocked ${first}, so you can't message or bid.`
      : sold
        ? item.soldTo === ME
          ? "You got this one. Message the seller about pickup if you haven't yet."
          : "This item has sold."
        : free
          ? "Message the seller to set up pickup."
          : "Pay cash or Venmo at pickup";

  return panel(
    <div className="grid md:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] md:items-start">
      {/* Photos: thumbnails down the left of the big photo */}
      <div className="min-w-0 p-4 pb-0 sm:p-7 md:col-start-1 md:row-start-1">
        <div className={`grid gap-4 ${photos.length > 1 ? "grid-cols-[64px_minmax(0,1fr)] sm:grid-cols-[72px_minmax(0,1fr)]" : "grid-cols-1"}`}>
          {photos.length > 1 ? (
            <div className="flex flex-col gap-2.5" role="group" aria-label="Photos">
              {photos.slice(0, 6).map((p, i) => (
                <button
                  key={`${i}-${p.slice(0, 30)}`}
                  type="button"
                  aria-label={`Show photo ${i + 1} of ${photos.length}`}
                  aria-pressed={i === at}
                  onClick={() => setAt(i)}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-(--w-tile) ${i === at ? "border-(--w-brand)" : "border-transparent hover:border-(--w-line)"} ${w.focus}`}
                >
                  <ListingPhoto {...coverOf({ photos: [p] })} title={item.title} category={item.category} sizes="72px" />
                </button>
              ))}
            </div>
          ) : null}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-(--w-tile)">
            <ListingPhoto
              key={current ?? "none"}
              {...coverOf({ photos: current ? [current] : [] })}
              title={item.title}
              category={item.category}
              sizes="(min-width: 768px) 560px, 100vw"
              priority
            />
          </div>
        </div>
      </div>

      {/* Right: title, price, button, what happens next, the seller */}
      <div className="min-w-0 self-stretch p-5 sm:p-7 md:col-start-2 md:row-start-1 md:border-l md:border-(--w-line)">
        {mine ? (
          <Link href="/sell" className={`inline-flex items-center gap-2 rounded-md text-[15px] font-semibold text-(--w-link) hover:underline ${w.focus}`}>
            Your listings
          </Link>
        ) : (
          <Link href={`/u/${sellerId}`} className={`group inline-flex max-w-full items-center gap-2.5 rounded-md ${w.focus}`}>
            <Avatar name={seller?.name ?? item.sellerName} photo={seller?.photo} size={36} />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-[16px] font-semibold text-(--w-ink) group-hover:underline">
                <span className="truncate">{seller?.name ?? item.sellerName}</span>
                <BadgeCheck className="size-4 shrink-0 text-(--w-free)" aria-label="Verified Kenyon student" />
              </span>
              <span className="flex items-center gap-1 text-[14px] text-(--w-muted)">
                {sum && sum.count && sum.avg !== null ? (
                  <>
                    <Star className="size-3.5 fill-current text-(--w-ink)" aria-hidden="true" />
                    <span className="font-semibold tabular-nums text-(--w-ink)">{sum.avg.toFixed(1)}</span>
                    <span>
                      · {sum.count} rating{sum.count === 1 ? "" : "s"}
                    </span>
                  </>
                ) : (
                  <span>New seller, no ratings yet</span>
                )}
              </span>
            </span>
          </Link>
        )}

        <h1 className="mt-4 text-[26px] font-semibold leading-[1.25] tracking-[-0.01em] text-(--w-brand) sm:text-[30px]">{item.title}</h1>

        <p className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-1">
          {free ? (
            <span className="text-[40px] font-semibold leading-none text-(--w-free)">Free</span>
          ) : sold ? (
            <span className="text-[30px] font-semibold leading-none">{item.soldFor ? `Sold for $${item.soldFor}` : "Given away"}</span>
          ) : (
            <span className="flex items-start leading-none text-(--w-price)">
              <span className="mt-1 text-[22px] font-semibold">$</span>
              <span className="text-[46px] font-semibold tabular-nums tracking-[-0.02em]">{price}</span>
            </span>
          )}
          {auction ? (
            <span className="pb-1 text-[15px] font-medium text-(--w-muted)">{bids ? `current bid · ${bids} bid${bids === 1 ? "" : "s"}` : "starting bid"}</span>
          ) : item.status === "active" && item.startPrice > price ? (
            <span className="pb-1 text-[16px] font-medium text-(--w-muted)">
              was <s>${item.startPrice}</s>
            </span>
          ) : null}
        </p>

        <p className="mt-4 flex items-center gap-2.5 text-[16px] font-semibold text-(--w-ink-2)">
          {book ? <CalendarClock className="size-5 shrink-0" aria-hidden="true" /> : <MapPin className="size-5 shrink-0" aria-hidden="true" />}
          {book ? `For ${item.where}` : `Pickup at ${item.where}`}
        </p>

        {auction && !blocked && !mine ? (
          <div className="mt-5 rounded-2xl bg-(--w-tile) p-4 [&_h2]:text-[16px]">
            <BidBox item={item} now={now} formId={formId} />
          </div>
        ) : null}

        {cta ? <div className="mt-5">{cta}</div> : null}
        {!mine && thread?.place && lineOpen(item) ? (
          <p className="mt-2.5 text-center text-[14px] font-semibold text-(--w-brand)">
            You&rsquo;re #{thread.place} in line. {first} sees who messaged first.
          </p>
        ) : null}
        <p className="mt-2.5 text-center text-[14px] text-(--w-muted)">{quiet}</p>
        {blocked ? (
          <p className="mt-1 text-center">
            <button type="button" onClick={() => unblock(sellerId)} className={`rounded-md text-[14px] font-semibold text-(--w-link) underline ${w.focus}`}>
              Unblock {first}
            </button>
          </p>
        ) : null}
        {note ? (
          <p role="status" className="mt-2 text-center text-[14px] font-semibold text-(--w-brand)">
            {note}
          </p>
        ) : null}

        {!sold ? (
          <p className="mt-4 flex items-center gap-2.5 rounded-2xl bg-(--w-free-tint) px-4 py-3 text-[15px] font-medium text-(--w-free)">
            <Leaf className="size-5 shrink-0" aria-hidden="true" />
            <span>
              Reusing this keeps about <strong className="font-semibold">{poundsOf(item)} lb</strong> out of the dumpster.
            </span>
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {mine ? null : <span className={`${w.capsTag} bg-(--w-free-tint) text-(--w-free)`}>Verified Kenyon student</span>}
          {item.views ? <span className={`${w.capsTag} bg-(--w-tile) text-(--w-ink-2)`}>{item.views} views</span> : null}
        </div>

        {/* Upcoming price drops ("Drops to $33 in 16 hours", "Free in 3 days") aren't shown on the listing (2026-12-09);
            only an auction's end time is. Sellers still see the full plan on /sell/[id]. */}
        {change && change.kind === "auction" ? (
          <p className="mt-4 flex items-center gap-2 border-y border-(--w-line) py-3 text-[15px] font-semibold text-(--w-price)">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--w-price) text-[13px] font-extrabold text-white"
            >
              !
            </span>
            <span className="flex-1">{change.long}</span>
          </p>
        ) : null}

        <section aria-labelledby="v9-about-h" className="mt-6 border-t border-(--w-line) pt-5">
          <h2 id="v9-about-h" className="text-[18px] font-semibold">
            About this item
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className={`${w.capsTag} bg-(--w-tile) text-(--w-ink-2)`}>{categoryNames[item.category]}</span>
            <span className={`${w.capsTag} bg-(--w-tile) text-(--w-ink-2)`}>{item.condition}</span>
            {book ? <span className={`${w.capsTag} bg-(--w-tint) text-(--w-brand)`}>{item.where}</span> : null}
          </div>
          {item.description ? (
            <>
              <p className={`mt-3 whitespace-pre-line text-[15px] leading-6 text-(--w-ink-2) ${more ? "" : "line-clamp-4"}`}>{item.description}</p>
              {item.description.length > 220 ? (
                <button type="button" onClick={() => setMore(!more)} className={`mt-1 rounded-md text-[14px] font-semibold text-(--w-link) hover:underline ${w.focus}`}>
                  {more ? "Show less" : "Read more"}
                </button>
              ) : null}
            </>
          ) : (
            <p className="mt-3 text-[15px] text-(--w-muted)">No description. Message the seller with questions.</p>
          )}
        </section>
      </div>
    </div>,
  );
}
