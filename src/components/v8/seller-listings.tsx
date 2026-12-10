"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, type Status } from "@/components/seller/seller-data";

import { EmptyState } from "./empty-state";
import { Segmented } from "./segmented";
import { SellerRowCard } from "./seller-row-card";
import { Toast } from "./toast";
import { ui } from "./ui";

const empty: Record<Status, string> = { active: "Nothing for sale right now.", free: "Nothing has turned free.", sold: "Nothing sold yet." };

// /sell (docs/feature-inventory.md 4.5): your listings in For sale / Free / Sold as row cards. ?tab=free|sold opens
// that tab. A just-published listing gets a "… is live." toast and a black border.
export function SellerListings() {
  const { now, listings: all, threads, justListed, clearJustListed, reset, live } = useMarket();
  // How many people are in line for each listing (place in line, 2026-12-09).
  const inLine = (id: string) => threads.filter((t) => t.listingId === id && t.role === "selling" && t.place).length;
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
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className={ui.h1}>Listings</h1>
        <Segmented<Status>
          label="Listing status"
          options={[
            { key: "active", label: "For sale", count: count("active") },
            { key: "free", label: "Free", count: count("free") },
            { key: "sold", label: "Sold", count: count("sold") },
          ]}
          value={tab}
          onChange={pick}
        />
      </div>

      {now === null ? (
        <div aria-hidden="true" className="mt-6 grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-km-photo bg-km-skeleton" />
          ))}
        </div>
      ) : shown.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {shown.map((l) => (
            <SellerRowCard key={l.id} item={l} now={now} highlight={l.id === justListed} interested={inLine(l.id)} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={empty[tab]}
          action={
            tab === "active" ? (
              <Link href="/sell/new" className={ui.secondaryPill}>
                List something
              </Link>
            ) : undefined
          }
        />
      )}

      {live ? null : (
        <p className={`mt-12 ${ui.meta}`}>
          Sample listings for now, saved in this browser. Real ones arrive once the database is set up.{" "}
          <button
            type="button"
            onClick={() => {
              reset();
              profiles.reset();
            }}
            className={ui.textLink}
          >
            Reset sample data
          </button>
        </p>
      )}

      {fresh ? <Toast text={`${fresh.title} is live.`} onClose={clearJustListed} /> : null}
    </div>
  );
}
