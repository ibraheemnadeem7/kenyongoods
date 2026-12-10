"use client";

import { MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { lastAt } from "@/components/market/thread-types";
import { sellerIdOf } from "@/components/profile/people";
import { coverOf, currentPrice } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";

// "Message <name>" on a /v2 profile (same rules as v8/message-button.tsx): messages belong to a listing, so it opens
// your latest conversation with them, or asks which of their listings it's about.
export function V10MessagePerson({ id, name }: { id: string; name: string }) {
  const base = useV10Base();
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

  return (
    <div className="relative">
      <button
        type="button"
        disabled={!existing && !theirs.length}
        aria-expanded={existing ? undefined : picking}
        onClick={() => (existing ? router.push(`${base}/messages/${existing.id}`) : setPicking((p) => !p))}
        className={`${v.btn} ${v.primary} ${v.md}`}
      >
        <MessageSquare aria-hidden="true" />
        {existing || theirs.length ? `Message ${first}` : "Nothing listed to ask about"}
      </button>
      {picking && !existing ? (
        <div className="absolute right-0 top-full z-30 mt-2 w-80 max-w-[calc(100vw-32px)] rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
          <p className="px-2 py-1.5 text-xs font-medium text-zinc-500">Which listing is it about?</p>
          <ul>
            {theirs.slice(0, 6).map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={async () => {
                    const t = await openThread(l.id);
                    if (t) router.push(`${base}/messages/${t}`);
                  }}
                  className={`flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-zinc-100 ${v.focus}`}
                >
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100">
                    <ListingPhoto {...coverOf(l)} title={l.title} category={l.category} sizes="36px" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm">{l.title}</span>
                  <span className={`text-sm font-medium tabular-nums ${l.status === "free" ? "text-(--w-free)" : ""}`}>
                    {l.status === "free" ? "Free" : `$${currentPrice(l, now ?? 0)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
