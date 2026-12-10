"use client";

import { DollarSign, Eye, Percent, Timer } from "lucide-react";
import Link from "next/link";

import { useMarket } from "../../market/market-store";
import { ME } from "../seller-data";
import { days, pct, sellerStats } from "../seller-stats";
import { CategoryTable } from "./category-table";
import { KpiTile } from "./kpi-tile";
import { ListingTable } from "./listing-table";
import { StatusBar } from "./status-bar";

const card = "rounded-2xl bg-white p-4 ring-1 ring-black/[0.09] sm:p-5";
const h2 = "text-[18px] font-semibold tracking-[-0.02em] text-ink";

// /sell/dashboard: the in-depth view, opened from Dashboard in the seller sidebar.
export function SellerDashboard() {
  const { now, listings: all } = useMarket();
  const listings = all.filter((l) => l.sellerId === ME);
  const s = now === null ? null : sellerStats(listings, now);
  const finished = s ? s.counts.sold + s.counts.free : 0;
  const perListing = s && listings.length ? Math.round(s.views / listings.length) : 0;

  return (
    <div>
      <div className="pb-6">
        <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-ink sm:text-[28px]">Dashboard</h1>
        <p className="mt-1 text-[14px] text-[#5c566b]">How your listings are doing, all in one place.</p>
      </div>

      {s === null ? (
        <div className="space-y-3" aria-hidden="true">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[112px] animate-pulse rounded-2xl bg-[#f7f6f4]" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-[#f7f6f4]" />
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl bg-[#f7f6f4] px-6 py-12 text-center">
          <p className="text-[16px] font-medium text-ink">No listings yet, so there&rsquo;s nothing to show.</p>
          <Link href="/sell/new" className="mt-3 inline-flex text-[15px] font-semibold text-plum underline-offset-4 hover:underline">
            List something
          </Link>
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            <KpiTile
              label="Earned"
              value={`$${s.earned}`}
              note={s.counts.sold ? `from ${s.counts.sold} sold · $${s.forSaleValue} still for sale` : `$${s.forSaleValue} for sale at today's prices`}
              Icon={DollarSign}
            />
            <KpiTile
              label="Sell rate"
              value={s.sellRate === null ? "–" : pct(s.sellRate)}
              note={finished ? `${s.counts.sold} of ${finished} finished listings sold` : "Nothing has finished yet"}
              Icon={Percent}
            />
            <KpiTile label="Views" value={String(s.views)} note={`about ${perListing} per listing`} Icon={Eye} />
            <KpiTile
              label="Time to sell"
              value={s.avgDaysToSell === null ? "–" : days(s.avgDaysToSell)}
              note={s.keptOfAsking === null ? "average, once something sells" : `average · kept ${pct(s.keptOfAsking)} of asking`}
              Icon={Timer}
            />
          </dl>

          <div className="mt-4">
            <section className={card} aria-labelledby="status-h">
              <h2 id="status-h" className={h2}>Where your listings are</h2>
              <div className="mt-4">
                <StatusBar counts={s.counts} />
              </div>
              <h3 className="mt-6 text-[15px] font-semibold text-ink">By category</h3>
              <div className="mt-2">
                <CategoryTable rows={s.byCategory} />
              </div>
            </section>

            </div>

          <section className={`${card} mt-4`} aria-labelledby="each-h">
            <h2 id="each-h" className={h2}>Each listing</h2>
            <p className="mb-4 mt-1 text-[13px] text-[#5c566b]">Tap a column to sort.<span className="sm:hidden"> Scroll sideways for more.</span></p>
            <ListingTable rows={s.rows} />
          </section>

          <p className="mt-6 text-[12px] text-[#5c566b]">Sample listings for now. Real numbers arrive once the database is set up.</p>
        </>
      )}
    </div>
  );
}
