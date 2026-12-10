"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "../market/market-store";
import { lastAt } from "../market/thread-types";
import { SellerPhoto } from "../seller/seller-photo";
import { coverOf, currentPrice } from "../seller/seller-data";
import { sellerIdOf } from "./people";

// Message from a profile. Messages always belong to a listing, so: open your latest conversation with them, or,
// with none yet, pick which of their listings it's about.
export function MessageButton({ id, name }: { id: string; name: string }) {
  const { now, listings, threads, openThread } = useMarket();
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  const first = name.split(" ")[0];

  const sellerOf = (listingId: string) => {
    const l = listings.find((x) => x.id === listingId);
    return l ? sellerIdOf(l) : null;
  };
  const existing = threads
    .filter((t) => t.messages.length && (t.role === "buying" ? sellerOf(t.listingId) === id : t.otherId === id))
    .sort((a, b) => lastAt(b) - lastAt(a))[0];
  const theirs = listings.filter((l) => sellerIdOf(l) === id && (l.status === "active" || l.status === "free"));

  const primary =
    "flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-plum px-5 text-[15px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#c9b8f0]";

  return (
    <>
      <button
        type="button"
        disabled={!existing && !theirs.length}
        aria-expanded={existing ? undefined : picking}
        onClick={() => (existing ? router.push(`/messages/${existing.id}`) : setPicking((p) => !p))}
        className={primary}
      >
        <MessageCircle className="size-4" aria-hidden="true" />
        {existing ? `Message ${first}` : theirs.length ? `Message ${first}` : "Nothing listed to ask about"}
      </button>
      {picking && !existing ? (
        <div className="w-full rounded-2xl bg-[#f7f6f4] p-3">
          <p className="px-1 text-[14px] font-semibold text-ink">Which listing is it about?</p>
          <ul className="mt-2 space-y-1">
            {theirs.slice(0, 6).map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={async () => {
                    const t = await openThread(l.id);
                    if (t) router.push(`/messages/${t}`);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left outline-none transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-plum"
                >
                  <span className="relative aspect-[4/3] w-12 shrink-0 overflow-hidden rounded-md bg-[#efece8]">
                    <SellerPhoto {...coverOf(l)} title={l.title} category={l.category} sizes="48px" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14px] text-ink">{l.title}</span>
                  <span className={`text-[14px] font-semibold tabular-nums ${l.status === "free" ? "text-plum" : "text-ink"}`}>
                    {l.status === "free" ? "Free" : `$${currentPrice(l, now ?? 0)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
