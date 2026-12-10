"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { useMarket } from "@/components/market/market-store";
import { ME } from "@/components/seller/seller-data";
import { days, pct, sellerStats } from "@/components/seller/seller-stats";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";
import { V10ListingStatsTable } from "./v10-listing-stats-table";
import { V10StatusBar } from "./v10-status-bar";

const name = (c: string) => c[0].toUpperCase() + c.slice(1);

// /v2/sell/dashboard in the v10 look (same numbers as v8/dashboard.tsx, from seller-stats.ts), laid out like
// shadcn's dashboard-01 block: four section cards (Earned, Sell rate, Views, Time to sell), then cards for where
// your listings are, by category, and every listing in a sortable table.
export function V10Dashboard() {
  const base = useV10Base();
  const { now, listings: all, live } = useMarket();
  const listings = all.filter((l) => l.sellerId === ME);
  const s = now === null ? null : sellerStats(listings, now);
  const finished = s ? s.counts.sold + s.counts.free : 0;
  const perListing = s && listings.length ? Math.round(s.views / listings.length) : 0;

  const card = (title: string, body: ReactNode, note?: string) => (
    <section className={`${v.card} min-w-0 p-5`}>
      <h2 className="text-sm font-semibold">{title}</h2>
      {note ? <p className="mt-0.5 text-xs text-zinc-500">{note}</p> : null}
      <div className="mt-4">{body}</div>
    </section>
  );

  return (
    <div>
      <Link href={`${base}/sell`} className={`inline-flex items-center gap-1.5 rounded-sm text-sm text-zinc-500 hover:text-zinc-900 ${v.focus}`}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Your listings
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-zinc-500">How your listings are doing, all in one place.</p>

      {s === null ? (
        <div aria-hidden="true" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-zinc-100" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
          <p className="text-sm font-medium">No listings yet, so there&rsquo;s nothing to show.</p>
          <Link href={`${base}/sell/new`} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
            List something
          </Link>
        </div>
      ) : (
        <>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Earned",
                value: `$${s.earned}`,
                note: s.counts.sold ? `from ${s.counts.sold} sold · $${s.forSaleValue} still for sale` : `$${s.forSaleValue} for sale at today's prices`,
              },
              {
                label: "Sell rate",
                value: s.sellRate === null ? "–" : pct(s.sellRate),
                note: finished ? `${s.counts.sold} of ${finished} finished listings sold` : "Nothing has finished yet",
              },
              { label: "Views", value: String(s.views), note: `about ${perListing} per listing` },
              {
                label: "Time to sell",
                value: s.avgDaysToSell === null ? "–" : days(s.avgDaysToSell),
                note: s.keptOfAsking === null ? "average, once something sells" : `average · kept ${pct(s.keptOfAsking)} of asking`,
              },
            ].map((t) => (
              <div key={t.label} className={`${v.card} p-5`}>
                <dt className="text-sm text-zinc-500">{t.label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{t.value}</dd>
                <dd className="mt-1 text-xs text-zinc-500">{t.note}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            {card("Where your listings are", <V10StatusBar counts={s.counts} />)}
            {card(
              "By category",
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                    <th scope="col" className="h-9 text-left font-medium">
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
                <tbody className="divide-y divide-zinc-100">
                  {s.byCategory.map((r) => (
                    <tr key={r.category} className="h-10">
                      <th scope="row" className="text-left font-normal">
                        {name(r.category)}
                      </th>
                      <td className="text-right tabular-nums">{r.listings}</td>
                      <td className="text-right tabular-nums">{r.views}</td>
                      <td className="text-right tabular-nums">${r.earned}</td>
                    </tr>
                  ))}
                </tbody>
              </table>,
            )}
          </div>

          <div className="mt-4">
            {card(
              "Each listing",
              <div className="text-sm [&_td]:text-sm [&_th]:text-xs">
                <V10ListingStatsTable rows={s.rows} />
              </div>,
              "Tap a column to sort.",
            )}
          </div>
          {live ? null : <p className="mt-6 text-xs text-zinc-500">Sample listings for now. Real numbers arrive once the database is set up.</p>}
        </>
      )}
    </div>
  );
}
