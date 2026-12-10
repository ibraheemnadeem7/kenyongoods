"use client";

import Link from "next/link";

import { ME, coverOf, currentPrice, type MarketListing } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { nextChange } from "@/lib/market/next-change";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";

// A v10 listing card (books and everything else): a bordered card with the photo on top and, under it, the title, the class and the price. No
// discount stickers or hover pills; a small "Free" or "Auction" badge only when it matters. Clicking opens the
// listing pop-up in place (Cmd-click: the listing page).
export function V10Card({ item, now, onOpen, priority = false }: { item: MarketListing; now: number; onOpen: (id: string) => void; priority?: boolean }) {
  const base = useV10Base();
  const free = item.status === "free";
  const auction = item.format === "auction" && item.status === "active";
  const price = currentPrice(item, now);
  const change = free ? null : nextChange(item, price, now);
  const ends = change?.kind === "auction" ? change.short.replace("Auction · ends", "Ends in") : null;
  const mine = item.sellerId === ME;

  return (
    <Link
      href={`${base}/listings/${item.id}`}
      scroll={false}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onOpen(item.id);
      }}
      className={`group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs transition-shadow hover:shadow-md ${v.focus}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden border-b border-zinc-200 bg-zinc-100">
        <ListingPhoto
          {...coverOf(item)}
          title={item.title}
          category={item.category}
          priority={priority}
          sizes="(min-width: 1536px) 18vw, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 48vw"
        />
        {free || auction || mine ? (
          <span className={`${v.badge} absolute left-2 top-2 border-transparent bg-white/95 shadow-xs`}>{free ? "Free" : auction ? "Auction" : "Yours"}</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="line-clamp-2 text-sm font-medium leading-5 text-zinc-900">{item.title}</p>
        <p className="mt-0.5 truncate text-xs text-zinc-500">{item.where}</p>
        <p className="mt-auto flex items-baseline gap-1.5 pt-2.5">
          <span className="text-[0.9375rem] font-semibold tabular-nums text-zinc-900">{free ? "Free" : `$${price}`}</span>
          {!free && !auction && item.startPrice > price ? (
            <span className="text-xs tabular-nums text-zinc-400">
              <span className="sr-only">originally ${item.startPrice}</span>
              <s aria-hidden="true">${item.startPrice}</s>
            </span>
          ) : null}
          {ends ? <span className="ml-auto truncate text-xs text-zinc-500">{ends}</span> : null}
        </p>
      </div>
    </Link>
  );
}
