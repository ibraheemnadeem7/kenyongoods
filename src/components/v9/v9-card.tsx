"use client";

import { Gavel, Gift, MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ME, coverOf, currentPrice, minNextBid, type MarketListing } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { nextChange } from "@/lib/market/next-change";

import { useV9Message } from "./use-v9-message";
import { V9Badge } from "./v9-badge";

// A listing tile, sized and worded like Weee!'s product cards: a square photo on a light tile with one badge and a
// round "+" in the corner that grows into a labeled pill on hover ("Message", "Bid $42", "Claim free"). Under it:
// the price in red (starting price struck through, or the bid count), the title, the place (dorm, or class for a
// book), and for auctions a short red line with the end time ("Ends in 2d"; coming price drops aren't shown, 2026-12-09). With `onOpen` (the buying page) the card opens
// the pop-up in place; without it (profiles) it goes to /listings/[id], which shows the same pop-up over the page.
// Cmd-click and "open in new tab" always get the listing page.
export function V9Card({
  item,
  now,
  onOpen,
  sizes,
  priority = false,
  oneLine = false,
}: {
  item: MarketListing;
  now: number;
  onOpen?: (id: string) => void;
  sizes?: string;
  priority?: boolean;
  oneLine?: boolean; // sideways rows: a one-line title, so one long title doesn't make the whole row taller
}) {
  const message = useV9Message();
  const router = useRouter();
  const open = (id: string) => (onOpen ? onOpen(id) : router.push(`/listings/${id}`, { scroll: false }));
  const [busy, setBusy] = useState(false);
  const free = item.status === "free";
  const auction = item.format === "auction" && item.status === "active";
  const mine = item.sellerId === ME;
  const price = currentPrice(item, now);
  const bids = item.bids.length;
  const place = mine ? `Yours · ${item.where}` : item.where;
  // What happens next, in red (v8's deal tag): only "Ends in 2d" for auctions.
  const change = free ? null : nextChange(item, price, now);
  // Buyers aren't told when the price will drop (2026-12-09): only an auction's end time shows.
  const next = change?.kind === "auction" ? change.short.replace("Auction · ends", "Ends in") : null;

  const action = mine
    ? null
    : free
      ? { label: "Claim free", icon: Gift }
      : auction
        ? { label: `Bid $${minNextBid(item)}`, icon: Gavel }
        : { label: "Message", icon: MessageCircle };

  return (
    <div className="group relative @container">
      <Link
        href={`/listings/${item.id}`}
        scroll={false}
        onClick={(e) => {
          if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          onOpen(item.id);
        }}
        className="block rounded-2xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--w-cta)"
      >
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-(--w-tile)">
          <ListingPhoto
            {...coverOf(item)}
            title={item.title}
            category={item.category}
            priority={priority}
            sizes={sizes ?? "(min-width: 1536px) 15vw, (min-width: 1280px) 18vw, (min-width: 768px) 24vw, (min-width: 640px) 32vw, 48vw"}
          />
          <span aria-hidden="true" className="absolute inset-0 bg-black/0 transition-colors duration-150 group-hover:bg-black/[0.03]" />
          <V9Badge item={item} now={now} />
        </div>

        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5">
          {free ? (
            <span className="text-[19px] font-semibold text-(--w-free)">Free</span>
          ) : (
            <span className="text-[19px] font-semibold tabular-nums text-(--w-price)">${price}</span>
          )}
          {!free && !auction && item.startPrice > price ? (
            <span className="text-[14px] font-medium tabular-nums text-(--w-muted)">
              <span className="sr-only">originally ${item.startPrice}</span>
              <s aria-hidden="true">${item.startPrice}</s>
            </span>
          ) : null}
          {auction ? <span className="text-[14px] text-(--w-muted)">{bids ? `${bids} bid${bids === 1 ? "" : "s"}` : "no bids yet"}</span> : null}
        </p>
        <p className={`mt-0.5 text-[15px] leading-[22px] text-(--w-ink) ${oneLine ? "truncate" : "line-clamp-2"}`} title={oneLine ? item.title : undefined}>
          {item.title}
        </p>
        <p className="mt-0.5 truncate text-[14px] leading-5 text-(--w-muted)">{place}</p>
        {next ? (
          <p className="mt-0.5 truncate text-[13px] font-semibold leading-5 text-(--w-price)">
            <span aria-hidden="true">{next}</span>
            <span className="sr-only">{change?.long}</span>
          </p>
        ) : null}
      </Link>

      {action ? (
        // A white circle with a purple "+" that widens into a pill with its label when you point at the card.
        <button
          type="button"
          disabled={busy}
          aria-label={`${action.label}: ${item.title}`}
          onClick={async () => {
            if (auction) return open(item.id);
            setBusy(true);
            const err = await message(item);
            if (err) setBusy(false);
          }}
          className="absolute right-2.5 top-[calc(100cqw-50px)] z-10 flex h-10 items-center justify-end overflow-hidden rounded-full bg-white text-(--w-brand) shadow-(--w-shadow) outline-none transition-[max-width,background-color] duration-200 ease-out [max-width:40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--w-cta) group-hover:[max-width:220px] focus-visible:[max-width:220px] hover:bg-(--w-tint) disabled:opacity-60"
        >
          <span className="whitespace-nowrap pl-4 pr-1 text-[15px] font-bold">{action.label}</span>
          <span className="flex size-10 shrink-0 items-center justify-center">
            <Plus className="size-[22px]" strokeWidth={2.5} aria-hidden="true" />
          </span>
        </button>
      ) : null}
    </div>
  );
}
