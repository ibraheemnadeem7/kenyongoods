"use client";

import Link from "next/link";

import { useMarket } from "@/components/market/market-store";
import { ME } from "@/components/seller/seller-data";
import { days, pct, sellerStats } from "@/components/seller/seller-stats";

import { EmptyState } from "./empty-state";
import { ListingStatsTable } from "./listing-stats-table";
import { StatTile } from "./stat-tile";
import { StatusBar } from "./status-bar";
import { ui } from "./ui";

const name = (c: string) => c[0].toUpperCase() + c.slice(1);

// /sell/dashboard (docs/feature-inventory.md 4.7): four numbers, where your listings are, by category, and every
// listing in a sortable table. Numbers come from seller-stats.ts (display only).
export function Dashboard() {
  const { now, listings: all, live } = useMarket();
  const listings = all.filter((l) => l.sellerId === ME);
  const s = now === null ? null : sellerStats(listings, now);
  const finished = s ? s.counts.sold + s.counts.free : 0;
  const perListing = s && listings.length ? Math.round(s.views / listings.length) : 0;

  return (
    <div>
      <h1 className={ui.h1}>Dashboard</h1>
      <p className="mt-1 text-[16px] text-km-text-3">How your listings are doing, all in one place.</p>

      {s === null ? (
        <div aria-hidden="true" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-km-panel bg-km-skeleton" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          title="No listings yet, so there's nothing to show."
          action={
            <Link href="/sell/new" className={ui.secondaryPill}>
              List something
            </Link>
          }
        />
      ) : (
        <>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Earned" value={`$${s.earned}`} note={s.counts.sold ? `from ${s.counts.sold} sold · $${s.forSaleValue} still for sale` : `$${s.forSaleValue} for sale at today's prices`} />
            <StatTile label="Sell rate" value={s.sellRate === null ? "–" : pct(s.sellRate)} note={finished ? `${s.counts.sold} of ${finished} finished listings sold` : "Nothing has finished yet"} />
            <StatTile label="Views" value={String(s.views)} note={`about ${perListing} per listing`} />
            <StatTile label="Time to sell" value={s.avgDaysToSell === null ? "–" : days(s.avgDaysToSell)} note={s.keptOfAsking === null ? "average, once something sells" : `average · kept ${pct(s.keptOfAsking)} of asking`} />
          </dl>

          <div className="mt-10 grid gap-10 xl:grid-cols-2">
            <section aria-labelledby="status-h">
              <h2 id="status-h" className={ui.h3}>
                Where your listings are
              </h2>
              <div className="mt-4">
                <StatusBar counts={s.counts} />
              </div>
            </section>
            <section aria-labelledby="cat-h">
              <h2 id="cat-h" className={ui.h3}>
                By category
              </h2>
              <table className="mt-2 w-full border-collapse text-[16px]">
                <thead>
                  <tr className="border-b border-km-line text-[14px] text-km-text-3">
                    <th scope="col" className="h-12 text-left font-medium">
                      Category
                    </th>
                    <th scope="col" className="text-right font-medium">
                      Listings
                    </th>
                    <th scope="col" className="text-right font-medium">
                      Views
                    </th>
                    <th scope="col" className="text-right font-medium">
                      Earned
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-km-line">
                  {s.byCategory.map((r) => (
                    <tr key={r.category} className="h-12">
                      <th scope="row" className="text-left font-normal">
                        {name(r.category)}
                      </th>
                      <td className="text-right tabular-nums">{r.listings}</td>
                      <td className="text-right tabular-nums">{r.views}</td>
                      <td className="text-right tabular-nums">${r.earned}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          <section aria-labelledby="each-h" className="mt-10">
            <h2 id="each-h" className={ui.h3}>
              Each listing
            </h2>
            <p className={`mt-1 ${ui.sub}`}>
              Tap a column to sort.<span className="md:hidden"> Scroll sideways for more.</span>
            </p>
            <div className="mt-2">
              <ListingStatsTable rows={s.rows} />
            </div>
          </section>

          {live ? null : <p className={`mt-10 ${ui.meta}`}>Sample listings for now. Real numbers arrive once the database is set up.</p>}
        </>
      )}
    </div>
  );
}
