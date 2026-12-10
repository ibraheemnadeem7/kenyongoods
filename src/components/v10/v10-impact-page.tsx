"use client";

import { ArrowRight, Leaf } from "lucide-react";
import Link from "next/link";

import { useImpact } from "@/components/market/use-impact";
import { CountUp } from "@/components/v8/count-up";
import { categoryNames } from "@/lib/market/filters";
import { MINI_FRIDGE_LB, categoryPounds, keywordPounds, milestoneOf } from "@/lib/market/impact";
import type { Category } from "@/lib/market/listings";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";
import { V10ClearOut } from "./v10-clear-out";
import { V10ImpactBoard } from "./v10-impact-board";

// /v2/impact in the v10 look (same numbers as v9-impact-page.tsx): the pounds kept out of the dumpster in a big
// card, three stat cards, the clear-out box next to the dorm leaderboard, what's getting a second life with bars,
// how we count, and a closing "Moving out soon?" card.
export function V10ImpactPage() {
  const base = useV10Base();
  const { impact, now, live } = useImpact();
  const milestone = impact ? milestoneOf(impact.pounds) : null;
  const fridges = impact ? Math.round(impact.pounds / MINI_FRIDGE_LB) : 0;
  const topCat = impact?.categories[0]?.pounds ?? 1;

  return (
    <div className="space-y-6">
      <section aria-labelledby="v10-impact-title" className={`${v.card} p-6 sm:p-10`}>
        <p className="flex flex-wrap items-center gap-2">
          <span className={`${v.badge} gap-1 border-green-200 bg-green-50 text-green-700`}>
            <Leaf className="size-3" aria-hidden="true" />
            #KeepItAtKenyon
          </span>
          {milestone ? <span className={v.badge}>We passed {milestone}</span> : null}
        </p>
        <h1 id="v10-impact-title" className="mt-4">
          <span className="block text-5xl font-semibold tabular-nums tracking-tight sm:text-7xl">
            {impact ? <CountUp value={impact.pounds} /> : <span className="opacity-30">0</span>}
            <span className="ml-2 text-2xl font-medium text-zinc-500 sm:text-3xl">lb</span>
          </span>
          <span className="mt-2 block text-lg font-medium text-zinc-900 sm:text-xl">kept out of the dumpster, thanks to you</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-zinc-500">
          {impact
            ? `Kenyon students are passing their stuff on instead of tossing it. That's as heavy as ${fridges.toLocaleString("en-US")} mini fridges.`
            : "Adding it all up…"}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={`${base}/sell/new`} className={`${v.btn} ${v.primary} ${v.md}`}>
            List something
            <ArrowRight aria-hidden="true" />
          </Link>
          <a href="#v10-board" className={`${v.btn} ${v.outline} ${v.md}`}>
            See the top dorms
          </a>
        </div>
        {!live ? <p className="mt-4 text-xs text-zinc-500">Sample numbers for now</p> : null}
      </section>

      {impact ? (
        <>
          <dl className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Things passed on", value: impact.items.toLocaleString("en-US") },
              { label: "Given away free", value: impact.freeItems.toLocaleString("en-US") },
              { label: "Kept between students", value: `$${impact.dollars.toLocaleString("en-US")}` },
            ].map((t) => (
              <div key={t.label} className={`${v.card} p-5`}>
                <dt className="text-sm text-zinc-500">{t.label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{t.value}</dd>
              </div>
            ))}
          </dl>

          <div id="v10-board" className="grid scroll-mt-20 grid-cols-1 items-start gap-4 lg:grid-cols-[360px_1fr]">
            <div className="min-w-0 lg:sticky lg:top-20">
              <V10ClearOut />
            </div>
            <div className={`${v.card} min-w-0 p-5`}>
              <V10ImpactBoard impact={impact} now={now!} />
            </div>
          </div>

          <section aria-labelledby="v10-by-cat" className={`${v.card} p-5`}>
            <h2 id="v10-by-cat" className="text-sm font-semibold">
              What&rsquo;s getting a second life
            </h2>
            <ul className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
              {impact.categories.map((c) => (
                <li key={c.category}>
                  <p className="flex justify-between gap-3 text-sm">
                    <span className="font-medium">{categoryNames[c.category]}</span>
                    <span className="tabular-nums text-zinc-500">
                      {c.pounds.toLocaleString("en-US")} lb · {c.items} things
                    </span>
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100" aria-hidden="true">
                    <div className="h-full rounded-full bg-(--w-brand)" style={{ width: `${Math.max(4, (c.pounds / topCat) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <details className={`${v.card} p-5`}>
            <summary className={`cursor-pointer rounded-sm text-sm font-semibold ${v.focus}`}>How we count</summary>
            <div className="mt-3 space-y-3 text-sm leading-6 text-zinc-600">
              <p>
                Something counts once it finds a new owner: sold, or given away and picked up. Listings still for sale don&rsquo;t count. We don&rsquo;t weigh
                anything, so each item gets a typical weight: a match in its title first, otherwise its category&rsquo;s average.
              </p>
              <p>
                <strong className="font-medium text-zinc-900">By title:</strong> {keywordPounds.map(([, lb, name]) => `${name} ${lb} lb`).join(" · ")}
              </p>
              <p>
                <strong className="font-medium text-zinc-900">By category:</strong>{" "}
                {(Object.keys(categoryPounds) as Category[]).map((c) => `${categoryNames[c]} ${categoryPounds[c]} lb`).join(" · ")}
              </p>
              {!live ? <p>These are sample numbers until the database is set up.</p> : null}
            </div>
          </details>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-zinc-100" />
          ))}
        </div>
      )}

      <section className={`${v.card} flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <h2 className="text-lg font-semibold">Moving out soon?</h2>
          <p className="mt-1 text-sm text-zinc-500">Your stuff has another semester in it. List it before you toss it.</p>
        </div>
        <Link href={`${base}/sell/new`} className={`${v.btn} ${v.primary} ${v.md}`}>
          List something
          <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
