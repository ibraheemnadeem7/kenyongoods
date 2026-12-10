"use client";

import { BadgeCheck, CalendarClock, Clock, Gavel, Leaf, MapPin, Pencil, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, coverOf, currentPrice, minNextBid } from "@/components/seller/seller-data";
import { V10Avatar } from "./v10-avatar";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { categoryNames } from "@/lib/market/filters";
import { poundsOf } from "@/lib/market/impact";
import { lineOpen } from "@/lib/market/line";
import { nextChange } from "@/lib/market/next-change";

import { useV10Base } from "./use-v10-base";
import { useV10Message } from "./use-v10-message";
import { v } from "./v10-ui";
import { V10BidBox } from "./v10-bid-box";

// One listing in the v10 look (same contents as v9-listing-detail.tsx): the big photo with thumbnails under it and
// nothing else, so the pop-up ends with the photo (2026-12-09); on the right the seller with their rating (opens their
// profile), the title, the price, pickup, the one purple button (Message seller, Claim it free, Place bid, Edit
// listing), your place in line, how much it keeps out of the dumpster, two badges, an auction's end time, and
// "About this item" (the description, four lines then Read more). Used in the pop-up and on /v2/listings/[id].
export function V10ListingDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const base = useV10Base();
  const { now, listings, threads, view } = useMarket();
  const { ready, person, summary, isBlocked, unblock } = useProfiles();
  const message = useV10Message();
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

  if (now === null) return <div className="h-[480px] animate-pulse bg-zinc-50" />;
  if (!item) {
    return (
      <div className="px-6 py-20 text-center">
        <p className="text-base font-semibold">This listing isn&rsquo;t up anymore.</p>
        <button type="button" onClick={onBack} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
          Back to the market
        </button>
      </div>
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
  const formId = `v10-bid-${item.id}`;
  const photos = item.photos;
  const current = photos[Math.min(at, Math.max(0, photos.length - 1))];
  const book = item.category === "books";
  const first = (seller?.name ?? item.sellerName).split(" ")[0];
  const cta = `${v.btn} ${v.primary} h-10 w-full px-4`;

  const send = async () => {
    setBusy(true);
    const err = await message(item);
    if (err) {
      setNote(err);
      setBusy(false);
    }
  };

  let action: ReactNode = null;
  if (mine)
    action = !sold ? (
      <Link href={`${base}/sell/${item.id}/edit`} className={cta}>
        <Pencil aria-hidden="true" />
        Edit listing
      </Link>
    ) : null;
  else if (blocked) action = null;
  else if (sold)
    action =
      item.soldTo === ME || thread ? (
        <button type="button" disabled={busy} onClick={send} className={cta}>
          {thread ? "Open your messages" : "Message seller"}
        </button>
      ) : null;
  else if (auction)
    action = (
      <button type="submit" form={formId} className={cta}>
        <Gavel aria-hidden="true" />
        Place bid · ${minNextBid(item)}
      </button>
    );
  else
    action = (
      <button type="button" disabled={busy} onClick={send} className={cta}>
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
          : "Pay cash or Venmo at pickup.";

  return (
    <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start">
      <div className="min-w-0 p-4 pb-0 sm:p-6 md:col-start-1 md:row-start-1">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
          <ListingPhoto
            key={current ?? "none"}
            {...coverOf({ photos: current ? [current] : [] })}
            title={item.title}
            category={item.category}
            sizes="(min-width: 768px) 560px, 100vw"
            priority
          />
        </div>
        {photos.length > 1 ? (
          <div className="mt-3 flex gap-2" role="group" aria-label="Photos">
            {photos.slice(0, 6).map((p, i) => (
              <button
                key={`${i}-${p.slice(0, 30)}`}
                type="button"
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-pressed={i === at}
                onClick={() => setAt(i)}
                className={`relative size-16 overflow-hidden rounded-md border bg-zinc-100 ${i === at ? "border-zinc-900 ring-1 ring-zinc-900" : "border-zinc-200 hover:border-zinc-400"} ${v.focus}`}
              >
                <ListingPhoto {...coverOf({ photos: [p] })} title={item.title} category={item.category} sizes="64px" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="min-w-0 self-stretch p-4 sm:p-6 md:col-start-2 md:row-start-1 md:border-l md:border-zinc-200">
        {mine ? (
          <Link href={`${base}/sell`} className={`inline-flex items-center gap-2 rounded-sm text-sm text-zinc-500 hover:text-zinc-900 ${v.focus}`}>
            Your listings
          </Link>
        ) : (
          <Link href={`${base}/u/${sellerId}`} className={`group inline-flex max-w-full items-center gap-2.5 rounded-md ${v.focus}`}>
            <V10Avatar name={seller?.name ?? item.sellerName} photo={seller?.photo} size={32} />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium group-hover:underline">
                <span className="truncate">{seller?.name ?? item.sellerName}</span>
                <BadgeCheck className="size-4 shrink-0 text-(--w-free)" aria-label="Verified Kenyon student" />
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-500">
                {sum && sum.count && sum.avg !== null ? (
                  <>
                    <Star className="size-3 fill-current text-zinc-900" aria-hidden="true" />
                    <span className="font-medium tabular-nums text-zinc-900">{sum.avg.toFixed(1)}</span>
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

        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{item.title}</h1>

        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {free ? (
            <span className="text-3xl font-semibold text-(--w-free)">Free</span>
          ) : sold ? (
            <span className="text-2xl font-semibold">{item.soldFor ? `Sold for $${item.soldFor}` : "Given away"}</span>
          ) : (
            <span className="text-3xl font-semibold tabular-nums">${price}</span>
          )}
          {auction ? (
            <span className="text-sm text-zinc-500">{bids ? `current bid · ${bids} bid${bids === 1 ? "" : "s"}` : "starting bid"}</span>
          ) : item.status === "active" && item.startPrice > price ? (
            <span className="text-sm text-zinc-500">
              was <s>${item.startPrice}</s>
            </span>
          ) : null}
        </p>

        <p className="mt-3 flex items-center gap-2 text-sm text-zinc-700">
          {book ? (
            <CalendarClock className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
          ) : (
            <MapPin className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
          )}
          {book ? `For ${item.where}` : `Pickup at ${item.where}`}
        </p>

        {change && change.kind === "auction" ? (
          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-red-600">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            {change.long}
          </p>
        ) : null}

        {auction && !blocked && !mine ? (
          <div className="mt-5 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
            <V10BidBox item={item} now={now} formId={formId} />
          </div>
        ) : null}

        {action ? <div className="mt-5">{action}</div> : null}
        {!mine && thread?.place && lineOpen(item) ? (
          <p className="mt-2 text-center text-sm font-medium text-(--w-brand)">
            You&rsquo;re #{thread.place} in line. {first} sees who messaged first.
          </p>
        ) : null}
        <p className="mt-2 text-center text-xs text-zinc-500">{quiet}</p>
        {blocked ? (
          <p className="mt-1 text-center">
            <button type="button" onClick={() => unblock(sellerId)} className={`rounded-sm text-sm font-medium underline underline-offset-4 ${v.focus}`}>
              Unblock {first}
            </button>
          </p>
        ) : null}
        {note ? (
          <p role="status" className="mt-2 text-center text-sm font-medium">
            {note}
          </p>
        ) : null}

        {!sold ? (
          <p className="mt-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800">
            <Leaf className="size-4 shrink-0" aria-hidden="true" />
            <span>
              Reusing this keeps about <strong className="font-semibold">{poundsOf(item)} lb</strong> out of the dumpster.
            </span>
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {mine ? null : <span className={v.badge}>Verified Kenyon student</span>}
          {item.views ? <span className={v.badge}>{item.views} views</span> : null}
        </div>

        <section aria-labelledby="v10-about-h" className="mt-5 border-t border-zinc-200 pt-4">
          <h2 id="v10-about-h" className="text-sm font-semibold">
            About this item
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={v.badge}>{categoryNames[item.category]}</span>
            <span className={v.badge}>{item.condition}</span>
            {book ? <span className={v.badge}>{item.where}</span> : null}
          </div>
          {item.description ? (
            <>
              <p className={`mt-3 whitespace-pre-line text-sm leading-6 text-zinc-700 ${more ? "" : "line-clamp-4"}`}>{item.description}</p>
              {item.description.length > 220 ? (
                <button type="button" onClick={() => setMore(!more)} className={`mt-1 rounded-sm text-sm font-medium underline underline-offset-4 ${v.focus}`}>
                  {more ? "Show less" : "Read more"}
                </button>
              ) : null}
            </>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">No description. Message the seller with questions.</p>
          )}
        </section>
      </div>
    </div>
  );
}
