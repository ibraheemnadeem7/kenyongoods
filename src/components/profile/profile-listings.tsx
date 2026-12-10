"use client";

import Link from "next/link";
import { useState } from "react";

import { V7Card } from "../market-v7/v7-card";
import type { MarketListing } from "../seller/seller-data";

type Show = "all" | "buy" | "auction";
const kinds: { key: Show; label: string }[] = [
  { key: "all", label: "All" },
  { key: "buy", label: "Buy now" },
  { key: "auction", label: "Auction" },
];

// Someone's listings that are up right now (Buy now, Auction and Free), with a Buy now / Auction switch.
export function ProfileListings({ items, now, mine }: { items: MarketListing[]; now: number; mine: boolean }) {
  const [show, setShow] = useState<Show>("all");
  const count = (k: Show) => (k === "all" ? items.length : items.filter((l) => l.status === "active" && l.format === k).length);
  const shown = show === "all" ? items : items.filter((l) => l.status === "active" && l.format === show);

  if (!items.length) {
    return (
      <div className="rounded-2xl bg-[#f7f6f4] px-6 py-10 text-center">
        <p className="text-[15px] text-[#3f3a4b]">{mine ? "You have nothing listed right now." : "Nothing listed right now."}</p>
        {mine ? (
          <Link href="/sell/new" className="mt-2 inline-flex text-[15px] font-semibold text-plum underline-offset-4 hover:underline">
            List something
          </Link>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <div role="group" aria-label="Show" className="inline-flex rounded-full bg-[#f3f1ee] p-1">
        {kinds.map((k) => (
          <button
            key={k.key}
            type="button"
            aria-pressed={show === k.key}
            onClick={() => setShow(k.key)}
            className={`h-9 rounded-full px-3.5 text-[14px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-plum ${show === k.key ? "bg-white text-ink shadow-sm" : "text-[#3f3a4b] hover:text-ink"}`}
          >
            {k.label} <span className="tabular-nums text-[#5c566b]">{count(k.key)}</span>
          </button>
        ))}
      </div>
      {shown.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shown.map((l) => (
            <li key={l.id}>
              <V7Card item={l} now={now} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl bg-[#f7f6f4] px-6 py-8 text-center text-[15px] text-[#3f3a4b]">None of these right now.</p>
      )}
    </div>
  );
}
