"use client";

import { BarChart3, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { useProfiles } from "@/components/profile/profile-store";
import { nextOf } from "@/components/seller/console/plan-rows";
import { curveName } from "@/components/seller/new/draft";
import { ME, coverOf, currentPrice, type SellerListing, type Status } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { V10Toast } from "./v10-toast";
import { lineOpen } from "@/lib/market/line";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";

const empty: Record<Status, string> = { active: "Nothing for sale right now.", free: "Nothing has turned free.", sold: "Nothing sold yet." };
const plural = (n: number, one: string, many: string) => (n === 0 ? `no ${many}` : `${n} ${n === 1 ? one : many}`);

// /v2/sell in the v10 look (same contents as v8/seller-listings.tsx): your listings in For sale / Free / Sold tabs
// as bordered row cards (title, price and what happens next, the plan, views and messages or how many are in line,
// the photo), with Dashboard and New listing buttons. ?tab=free|sold opens that tab. A just-published listing gets a
// "… is live." toast and a dark border.
export function V10SellerListings() {
  const base = useV10Base();
  const { now, listings: all, threads, justListed, clearJustListed, reset, live } = useMarket();
  const profiles = useProfiles();
  const inLine = (id: string) => threads.filter((t) => t.listingId === id && t.role === "selling" && t.place).length;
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
    window.history.replaceState(null, "", s === "active" ? `${base}/sell` : `${base}/sell?tab=${s}`);
  };
  const count = (s: Status) => listings.filter((l) => l.status === s).length;
  const shown = listings.filter((l) => l.status === tab);

  const row = (item: SellerListing) => {
    const next = nextOf(item, now ?? 0);
    const price = currentPrice(item, now ?? 0);
    const plan = item.format === "auction" ? "Auction" : curveName(item.curve);
    const priceText = item.status === "free" ? "Free" : item.status === "sold" ? (item.soldFor ? `$${item.soldFor}` : "Given away") : `$${price}`;
    const interested = inLine(item.id);
    return (
      <Link
        key={item.id}
        href={`${base}/sell/${item.id}`}
        className={`flex h-24 overflow-hidden rounded-xl border bg-white shadow-xs transition-colors hover:bg-zinc-50 ${item.id === justListed ? "border-zinc-900" : "border-zinc-200"} ${v.focus}`}
      >
        <span className="relative h-full w-24 shrink-0 border-r border-zinc-200 bg-zinc-100">
          <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="96px" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-4">
          <span className="truncate text-sm font-medium">{item.title}</span>
          <span className="truncate text-[0.8125rem]">
            <span className={`font-semibold tabular-nums ${item.status === "free" ? "text-(--w-free)" : ""}`}>{priceText}</span>
            <span className={next.drop ? "text-red-600" : "text-zinc-500"}> · {next.text}</span>
          </span>
          <span className="truncate text-xs text-zinc-500">
            {plan} · {plural(item.views, "view", "views")} ·{" "}
            {interested && lineOpen(item) ? (
              <span className="font-medium text-(--w-brand)">{interested} in line</span>
            ) : (
              plural(item.messages, "message", "messages")
            )}
          </span>
        </span>
      </Link>
    );
  };

  const tabBtn = (s: Status, label: string) => (
    <button
      key={s}
      type="button"
      aria-pressed={tab === s}
      onClick={() => pick(s)}
      className={`flex h-7 items-center gap-1.5 rounded-md px-3 text-[0.8125rem] font-medium transition-colors ${tab === s ? "bg-white text-zinc-900 shadow-xs" : "text-zinc-600 hover:text-zinc-900"} ${v.focus}`}
    >
      {label} <span className="text-zinc-400">{count(s)}</span>
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your listings</h1>
          <p className="mt-1 text-sm text-zinc-500">Everything you&rsquo;re selling or giving away.</p>
        </div>
        <div className="flex gap-2">
          <Link href={`${base}/sell/dashboard`} className={`${v.btn} ${v.outline} ${v.md}`}>
            <BarChart3 aria-hidden="true" />
            Dashboard
          </Link>
          <Link href={`${base}/sell/new`} className={`${v.btn} ${v.primary} ${v.md}`}>
            <Plus aria-hidden="true" />
            New listing
          </Link>
        </div>
      </div>

      <div role="group" aria-label="Listing status" className="mt-6 inline-flex h-9 items-center gap-0.5 rounded-lg bg-zinc-100 p-1">
        {tabBtn("active", "For sale")}
        {tabBtn("free", "Free")}
        {tabBtn("sold", "Sold")}
      </div>

      {now === null ? (
        <div aria-hidden="true" className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-zinc-100" />
          ))}
        </div>
      ) : shown.length ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{shown.map(row)}</div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
          <p className="text-sm font-medium">{empty[tab]}</p>
          {tab === "active" ? (
            <Link href={`${base}/sell/new`} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
              List something
            </Link>
          ) : null}
        </div>
      )}

      {live ? null : (
        <p className="mt-10 text-xs text-zinc-500">
          Sample listings for now, saved in this browser. Real ones arrive once the database is set up.{" "}
          <button
            type="button"
            onClick={() => {
              reset();
              profiles.reset();
            }}
            className={`rounded-sm font-medium text-zinc-900 underline underline-offset-4 ${v.focus}`}
          >
            Reset sample data
          </button>
        </p>
      )}
      {fresh ? <V10Toast text={`${fresh.title} is live.`} onClose={clearJustListed} /> : null}
    </div>
  );
}
