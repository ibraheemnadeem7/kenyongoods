"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "../../market/market-store";
import { useProfiles } from "../../profile/profile-store";
import { ME, type Status } from "../../seller/seller-data";
import { v2Focus, v2Link, v2Segment, v2Sheet, v2Track } from "../v2-ui";
import { V2ListingRow, v2RowCols } from "./v2-listing-row";

const labels: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };
const empty: Record<Status, string> = {
  active: "Nothing for sale right now.",
  free: "Nothing has turned free.",
  sold: "Nothing sold yet.",
};

// Design v2 /design/v2/sell (2026-10-31): "Your listings" with For sale / Free / Sold as a segmented control (counts
// in mono), the "<title> is live." banner after publishing, and your listings as rows in one white sheet. Same data
// and ?tab= as v1 and the current /sell.
export function V2SellerListings() {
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
    window.history.replaceState(null, "", s === "active" ? "/design/v2/sell" : `/design/v2/sell?tab=${s}`);
  };
  const count = (s: Status) => listings.filter((l) => l.status === s).length;
  const shown = listings.filter((l) => l.status === tab);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.01em]">Your listings</h1>
        <div role="tablist" aria-label="Listing status" className={v2Track}>
          {(Object.keys(labels) as Status[]).map((s) => (
            <button key={s} type="button" role="tab" aria-selected={s === tab} onClick={() => pick(s)} className={v2Segment(s === tab)}>
              {labels[s]}
              {now === null ? null : <span className="gg-mono text-[12px] font-normal text-(--gg-muted)">{count(s)}</span>}
            </button>
          ))}
        </div>
      </div>

      {fresh ? (
        <div role="status" className="mt-5 flex min-h-12 items-center gap-2.5 rounded-[8px] bg-(--gg-brand-tint) py-1.5 pl-3.5 pr-2 text-[14px] text-(--gg-brand-ink)">
          <Check className="size-[18px] shrink-0" strokeWidth={2.25} aria-hidden="true" />
          <p className="flex-1">
            <span className="font-semibold text-(--gg-ink)">{fresh.title}</span> is live.
          </p>
          <button type="button" aria-label="Dismiss" onClick={clearJustListed} className={`flex size-8 items-center justify-center rounded-[8px] hover:bg-white/60 ${v2Focus}`}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {now === null ? (
        <div className={`${v2Sheet} mt-4 h-[300px] animate-pulse`} aria-hidden="true" />
      ) : shown.length ? (
        <div className={`${v2Sheet} mt-4 overflow-hidden`}>
          <div className={`${v2RowCols} hidden h-10 border-b border-(--gg-line) bg-(--gg-paper) sm:grid`} aria-hidden="true">
            <span className="gg-label">Item</span>
            <span className="gg-label text-right">Price now</span>
            <span className="gg-label text-right">What&rsquo;s next</span>
            <span />
          </div>
          {shown.map((l) => (
            <V2ListingRow key={l.id} item={l} now={now} highlight={l.id === justListed} />
          ))}
        </div>
      ) : (
        <div className={`${v2Sheet} mt-4 px-6 py-14 text-center`}>
          <p className="text-[17px] font-semibold">{empty[tab]}</p>
          {tab === "active" ? (
            <Link href="/sell/new" className={`mt-1.5 inline-flex text-[15px] ${v2Link}`}>
              List something
            </Link>
          ) : null}
        </div>
      )}

      {live ? null : (
        <p className="mt-5 text-[12px] text-(--gg-muted)">
          Sample listings for now, saved in this browser.{" "}
          <button
            type="button"
            onClick={() => {
              reset();
              profiles.reset();
            }}
            className={`font-medium text-(--gg-ink-2) underline underline-offset-2 hover:text-(--gg-ink) ${v2Focus}`}
          >
            Reset sample data
          </button>
        </p>
      )}
    </div>
  );
}
