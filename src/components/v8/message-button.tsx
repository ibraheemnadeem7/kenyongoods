"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { lastAt } from "@/components/market/thread-types";
import { sellerIdOf } from "@/components/profile/people";
import { coverOf, currentPrice } from "@/components/seller/seller-data";

import { ListingPhoto } from "./listing-photo";
import { ui } from "./ui";

// Message from a profile (docs/feature-inventory.md 4.9). Messages belong to a listing, so: open your latest
// conversation with them, or pick which of their listings it's about.
export function MessageButton({ id, name }: { id: string; name: string }) {
  const { now, listings, threads, openThread } = useMarket();
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  const first = name.split(" ")[0];
  const sellerOf = (listingId: string) => {
    const l = listings.find((x) => x.id === listingId);
    return l ? sellerIdOf(l) : null;
  };
  const existing = threads.filter((t) => t.messages.length && (t.role === "buying" ? sellerOf(t.listingId) === id : t.otherId === id)).sort((a, b) => lastAt(b) - lastAt(a))[0];
  const theirs = listings.filter((l) => sellerIdOf(l) === id && (l.status === "active" || l.status === "free"));

  return (
    <div className="relative">
      <button
        type="button"
        disabled={!existing && !theirs.length}
        aria-expanded={existing ? undefined : picking}
        onClick={() => (existing ? router.push(`/messages/${existing.id}`) : setPicking((p) => !p))}
        className={ui.primaryPill}
      >
        <MessageCircle className="size-5" aria-hidden="true" />
        {existing || theirs.length ? `Message ${first}` : "Nothing listed to ask about"}
      </button>
      {picking && !existing ? (
        <div className="absolute left-0 top-full z-30 mt-2 w-80 max-w-[calc(100vw-32px)] rounded-km-panel bg-white p-2 shadow-km-menu">
          <p className="px-3 py-2 text-[14px] font-medium text-km-text-3">Which listing is it about?</p>
          <ul>
            {theirs.slice(0, 6).map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={async () => {
                    const t = await openThread(l.id);
                    if (t) router.push(`/messages/${t}`);
                  }}
                  className="flex min-h-14 w-full items-center gap-3 rounded-km-input px-3 py-2 text-left outline-none hover:bg-km-fill focus-visible:bg-km-fill"
                >
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-km-input bg-km-fill">
                    <ListingPhoto {...coverOf(l)} title={l.title} category={l.category} sizes="40px" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[16px]">{l.title}</span>
                  <span className={`text-[14px] font-medium tabular-nums ${l.status === "free" ? "text-km-green" : ""}`}>{l.status === "free" ? "Free" : `$${currentPrice(l, now ?? 0)}`}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
