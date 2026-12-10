"use client";

import { DollarSign, Eye, Percent, Timer } from "lucide-react";
import Link from "next/link";

import { useMarket } from "../../market/market-store";
import { ME } from "../../seller/seller-data";
import { days, pct, sellerStats } from "../../seller/seller-stats";
import { V1CategoryBars } from "./v1-category-bars";
import { V1Kpi } from "./v1-kpi";
import { V1ListingRows } from "./v1-listing-rows";
import { V1StatusSplit } from "./v1-status-split";

const card = "rounded-2xl border border-[#e6e6e6] bg-white p-5 sm:p-6";

// Design v1 /design/v1/sell/dashboard (2026-10-30). Same numbers as SellerDashboard (seller-stats.ts), laid out with
// a clear order: Earned as the one green hero tile, then Sell rate, Views and Time to sell; then where your listings
// are (status bar) and categories (bars) on the left, and every listing as sortable rows on the right.
export function V1Dashboard() {
  const { now, listings: all } = useMarket();
  const listings = all.filter((l) => l.sellerId === ME);
  const s = now === null ? null : sellerStats(listings, now);
  const finished = s ? s.counts.sold + s.counts.free : 0;
  const perListing = s && listings.length ? Math.round(s.views / listings.length) : 0;

  if (s === null) {
    return (
      <div className="space-y-4" aria-hidden="true">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[150px] animate-pulse rounded-2xl bg-[#f3f3f3]" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-[#f3f3f3]" />
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="mt-10 text-center">
        <p className="text-[18px] font-bold">No listings yet, so there&rsquo;s nothing to show.</p>
        <Link href="/sell/new" className="mt-1 inline-flex text-[15px] font-semibold text-[#111111] underline underline-offset-4 hover:opacity-70">
          List something
        </Link>
      </div>
    );
  }

  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <V1Kpi
          hero
          label="Earned"
          value={`$${s.earned}`}
          note={s.counts.sold ? `from ${s.counts.sold} sold · $${s.forSaleValue} still for sale` : `$${s.forSaleValue} for sale at today's prices`}
          Icon={DollarSign}
        />
        <V1Kpi label="Sell rate" value={s.sellRate === null ? "–" : pct(s.sellRate)} note={finished ? `${s.counts.sold} of ${finished} finished listings sold` : "Nothing has finished yet"} Icon={Percent} />
        <V1Kpi label="Views" value={String(s.views)} note={`about ${perListing} per listing`} Icon={Eye} />
        <V1Kpi
          label="Time to sell"
          value={s.avgDaysToSell === null ? "–" : days(s.avgDaysToSell)}
          note={s.keptOfAsking === null ? "average, once something sells" : `average · kept ${pct(s.keptOfAsking)} of asking`}
          Icon={Timer}
        />
      </dl>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <section className={card} aria-labelledby="v1-where-h">
            <h2 id="v1-where-h" className="text-[18px] font-bold">
              Where your listings are
            </h2>
            <div className="mt-4">
              <V1StatusSplit counts={s.counts} />
            </div>
          </section>
          <section className={card} aria-labelledby="v1-cat-h">
            <h2 id="v1-cat-h" className="text-[18px] font-bold">
              By category
            </h2>
            <div className="mt-4">
              <V1CategoryBars rows={s.byCategory} />
            </div>
          </section>
        </div>
        <section className={card} aria-labelledby="v1-each-h">
          <V1ListingRows rows={s.rows} />
        </section>
      </div>

      <p className="mt-6 text-[12px] text-[#707070]">Sample listings for now. Real numbers arrive once the database is set up.</p>
    </div>
  );
}
