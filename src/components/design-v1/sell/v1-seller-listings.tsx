"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "../../market/market-store";
import { useProfiles } from "../../profile/profile-store";
import { ME, type Status } from "../../seller/seller-data";
import { V1SellerCard } from "./v1-seller-card";

const labels: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };
const empty: Record<Status, string> = {
  active: "Nothing for sale right now.",
  free: "Nothing has turned free.",
  sold: "Nothing sold yet.",
};

// Design v1 /design/v1/sell (2026-10-30): your listings as a grid of cards, like a Depop shop page, with
// For sale / Free / Sold as underlined tabs. Same data and ?tab= as the current /sell.
export function V1SellerListings() {
  const { now, listings: all, justListed, clearJustListed, reset, live } = useMarket();
  const profiles = useProfiles();
  const listings = all.filter((l) => l.sellerId === ME);
  const fresh = listings.find((l) => l.id === justListed);

  const [tab, setTab] = useState<Status>("active");
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address after mount
    if (t === "free" || t === "sold") setTab(t);
  }, []);
  const pick = (s: Status) => {
    setTab(s);
    window.history.replaceState(null, "", s === "active" ? "/design/v1/sell" : `/design/v1/sell?tab=${s}`);
  };
  const count = (s: Status) => listings.filter((l) => l.status === s).length;
  const shown = listings.filter((l) => l.status === tab);

  return (
    <div>
      <div role="tablist" aria-label="Listing status" className="flex gap-7 border-b border-[#e6e6e6]">
        {(Object.keys(labels) as Status[]).map((s) => {
          const on = s === tab;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => pick(s)}
              className={`relative -mb-px h-12 text-[16px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                on ? "text-[#111111] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#111111]" : "text-[#707070] hover:text-[#111111]"
              }`}
            >
              {labels[s]} <span className="font-medium tabular-nums text-[#a3a3a3]">{now === null ? "" : count(s)}</span>
            </button>
          );
        })}
      </div>

      {fresh ? (
        <div role="status" className="mt-5 flex items-center gap-3 rounded-xl bg-[#f1eafd] px-4 py-3 text-[15px] text-[#4c1d95]">
          <Check className="size-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <p className="flex-1">
            <span className="font-semibold">{fresh.title}</span> is live.
          </p>
          <button type="button" aria-label="Dismiss" onClick={clearJustListed} className="flex size-8 items-center justify-center rounded-full outline-none hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-[#6D28D9]">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {now === null ? (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-[#f3f3f3]" />
          ))}
        </div>
      ) : shown.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((l) => (
            <V1SellerCard key={l.id} item={l} now={now} highlight={l.id === justListed} />
          ))}
        </div>
      ) : (
        <div className="mt-16 text-center">
          <p className="text-[18px] font-bold">{empty[tab]}</p>
          {tab === "active" ? (
            <Link href="/sell/new" className="mt-1 inline-flex text-[15px] font-semibold text-[#111111] underline underline-offset-4 hover:opacity-70">
              List something
            </Link>
          ) : null}
        </div>
      )}

      {live ? null : (
        <p className="mt-10 text-[12px] text-[#707070]">
          Sample listings for now, saved in this browser.{" "}
          <button
            type="button"
            onClick={() => {
              reset();
              profiles.reset();
            }}
            className="font-medium text-[#444444] underline underline-offset-2 outline-none hover:text-[#111111] focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            Reset sample data
          </button>
        </p>
      )}
    </div>
  );
}
