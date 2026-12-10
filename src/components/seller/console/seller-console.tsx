"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "../../market/market-store";
import { useProfiles } from "../../profile/profile-store";
import { ME, type Status } from "../seller-data";
import { StatusTabs } from "../status-tabs";
import { ListingsList } from "./listings-list";

const empty: Record<Status, string> = {
  active: "Nothing for sale right now.",
  free: "Nothing has turned free.",
  sold: "Nothing sold yet.",
};

// /sell, the seller console (2026-10-17, direction C): your listings in one tab as a two-line list, at most 760px wide.
// A row opens that listing at /sell/[id]. ?tab=free or ?tab=sold opens on that tab (the listing page's Back uses it).
export function SellerConsole() {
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
    window.history.replaceState(null, "", s === "active" ? "/sell" : `/sell?tab=${s}`);
  };

  const count = (s: Status) => listings.filter((l) => l.status === s).length;
  const shown = listings.filter((l) => l.status === tab);

  return (
    <div className="max-w-[760px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-ink sm:text-[28px]">Listings</h1>
        <StatusTabs
          value={tab}
          counts={{ active: count("active"), free: count("free"), sold: count("sold") }}
          onChange={pick}
        />
      </div>

      {fresh ? (
        <div role="status" className="mt-4 flex items-center gap-3 rounded-2xl bg-[#ede5ff] px-4 py-3 text-[15px] text-[#3b1a7a]">
          <Check className="size-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <p className="flex-1">
            <span className="font-semibold">{fresh.title}</span> is live.
          </p>
          <button type="button" aria-label="Dismiss" onClick={clearJustListed} className="flex size-8 items-center justify-center rounded-full outline-none hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-plum">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {now === null ? (
        <div className="mt-4 h-72 animate-pulse rounded-2xl bg-[#f7f6f4]" aria-hidden="true" />
      ) : shown.length ? (
        <div className="mt-4">
          <ListingsList rows={shown} highlightId={justListed} now={now} />
        </div>
      ) : (
        <div className="mt-4 rounded-2xl bg-[#f7f6f4] px-6 py-12 text-center">
          <p className="text-[16px] font-medium text-ink">{empty[tab]}</p>
          {tab === "active" ? (
            <Link href="/sell/new" className="mt-3 inline-flex text-[15px] font-semibold text-plum underline-offset-4 hover:underline">
              List something
            </Link>
          ) : null}
        </div>
      )}

      {live ? null : (
        <p className="mt-6 text-[12px] text-[#5c566b]">
          Sample listings for now, saved in this browser. Real ones arrive once the database is set up.{" "}
          <button
            type="button"
            onClick={() => {
              reset();
              profiles.reset();
            }}
            className="font-medium text-[#3f3a4b] underline underline-offset-2 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
            Reset sample data
          </button>
        </p>
      )}
    </div>
  );
}
