"use client";

import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";

import { useImpact } from "@/components/market/use-impact";
import { CategoryIcon } from "@/components/v8/category-icon";
import { CountUp } from "@/components/v8/count-up";
import { categoryNames } from "@/lib/market/filters";
import { MINI_FRIDGE_LB, categoryPounds, keywordPounds, milestoneOf } from "@/lib/market/impact";
import type { Category } from "@/lib/market/listings";

import { V9ClearOut } from "./v9-clear-out";
import { V9Frame } from "./v9-frame";
import { V9ImpactBoard } from "./v9-impact-board";
import { w } from "./v9-ui";

const heroIcons: Category[] = ["furniture", "books", "kitchen", "electronics", "clothing", "sports"];

// /impact in the v9 look (2026-11-29), same frame, font and colors as the rest of the site (it had its own navy
// and orange #TeamTrees look before). A lavender hero card with the big purple counter and the category
// illustrations, three stat tiles, the clear-out box next to the leaderboard, a "second life" list with purple
// bars, how we count, and a yellow closing banner like the bar on top of the other pages.
export function V9ImpactPage({ email }: { email: string | null }) {
  const { impact, now, live } = useImpact();
  const milestone = impact ? milestoneOf(impact.pounds) : null;
  const fridges = impact ? Math.round(impact.pounds / MINI_FRIDGE_LB) : 0;
  const topCat = impact?.categories[0]?.pounds ?? 1;

  return (
    <V9Frame email={email} promo={false}>
      <div className="pt-6">
        {/* Hero */}
        <section aria-labelledby="impact-title" className="relative overflow-hidden rounded-3xl bg-(--w-tint) px-6 py-10 sm:px-12 sm:py-14">
          <div className="relative z-10 max-w-[640px]">
            <p className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-(--w-brand)">#KeepItAtKenyon</span>
              {milestone ? (
                <a href="#feed" className={`inline-flex h-7 items-center rounded-full bg-(--w-promo) px-3 text-[13px] font-semibold text-(--w-ink) hover:underline ${w.focus}`}>
                  🎉 We passed {milestone}!
                </a>
              ) : null}
            </p>
            <h1 id="impact-title" className="mt-4">
              <span className="block text-[64px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-(--w-brand) sm:text-[96px]">
                {impact ? <CountUp value={impact.pounds} /> : <span className="opacity-30">0</span>}
                <span className="ml-2 text-[32px] tracking-normal sm:text-[44px]">lb</span>
              </span>
              <span className="mt-3 block text-[22px] font-semibold leading-8 text-(--w-ink) sm:text-[28px] sm:leading-9">kept out of the dumpster, thanks to you</span>
            </h1>
            <p className="mt-3 max-w-[540px] text-[16px] leading-7 text-(--w-ink-2) sm:text-[18px]">
              {impact
                ? `Kenyon students are passing their stuff on instead of tossing it. That's as heavy as ${fridges.toLocaleString("en-US")} mini fridges.`
                : "Adding it all up…"}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/sell/new" className={`inline-flex h-12 items-center gap-2 rounded-full bg-(--w-cta) px-6 text-[16px] font-semibold text-white hover:bg-(--w-cta-hover) ${w.focus}`}>
                List something
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              <a href="#feed" className={`inline-flex h-12 items-center gap-2 rounded-full border border-(--w-brand) bg-white px-6 text-[16px] font-semibold text-(--w-brand) hover:bg-(--w-tint-strong) ${w.focus}`}>
                <MapPin className="size-5" aria-hidden="true" />
                See the top dorms
              </a>
            </div>
            {!live ? <p className="mt-5 text-[13px] text-(--w-muted)">Sample numbers for now</p> : null}
          </div>
          {/* The category illustrations floating on the right, like the product shots in Weee!'s banners */}
          <div aria-hidden="true" className="pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 grid-cols-3 gap-4 lg:grid xl:right-10">
            {heroIcons.map((c, i) => (
              <span key={c} className={i % 2 ? "translate-y-8" : ""}>
                <CategoryIcon category={c} size={i === 1 || i === 4 ? 112 : 96} tone="bg-white shadow-(--w-shadow)" />
              </span>
            ))}
          </div>
        </section>

        {impact ? (
          <>
            {/* Three numbers */}
            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {[
                { label: "Things passed on", value: impact.items.toLocaleString("en-US"), cat: "furniture" as Category },
                { label: "Given away free", value: impact.freeItems.toLocaleString("en-US"), cat: "free" as Category },
                { label: "Kept between students", value: `$${impact.dollars.toLocaleString("en-US")}`, cat: "electronics" as Category },
              ].map((t) => (
                <div key={t.label} className="flex items-center gap-4 rounded-2xl border border-(--w-line) bg-white p-5">
                  <CategoryIcon category={t.cat} size={56} tone="bg-(--w-tile)" />
                  <div>
                    <dd className="text-[30px] font-semibold leading-none tabular-nums sm:text-[34px]">{t.value}</dd>
                    <dt className="mt-1.5 text-[14px] text-(--w-muted)">{t.label}</dt>
                  </div>
                </div>
              ))}
            </dl>

            {/* Clear-out box and leaderboard */}
            <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-[380px_1fr] lg:gap-14">
              <div className="min-w-0 lg:sticky lg:top-28">
                <V9ClearOut />
              </div>
              <V9ImpactBoard impact={impact} now={now!} />
            </div>

            {/* By category */}
            <section aria-labelledby="by-cat" className="mt-14">
              <h2 id="by-cat" className={w.h2}>
                What&rsquo;s getting a second life
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {impact.categories.map((c) => (
                  <li key={c.category} className="flex items-center gap-4 rounded-2xl bg-(--w-tile) p-4">
                    <CategoryIcon category={c.category} size={52} tone="bg-white" />
                    <div className="min-w-0 flex-1">
                      <p className="flex justify-between gap-3 text-[16px] font-medium">
                        <span>{categoryNames[c.category]}</span>
                        <span className="font-semibold tabular-nums text-(--w-brand)">{c.pounds.toLocaleString("en-US")} lb</span>
                      </p>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
                        <div className="h-full rounded-full bg-(--w-cta)" style={{ width: `${Math.max(4, (c.pounds / topCat) * 100)}%` }} />
                      </div>
                      <p className="mt-1 text-[14px] text-(--w-muted)">{c.items} things</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* How we count */}
            <details className="mt-8 rounded-2xl border border-(--w-line) p-5">
              <summary className={`cursor-pointer rounded-md text-[16px] font-semibold ${w.focus}`}>How we count</summary>
              <div className="mt-3 space-y-3 text-[15px] leading-6 text-(--w-ink-2)">
                <p>
                  Something counts once it finds a new owner: sold, or given away and picked up. Listings still for sale don&rsquo;t count. We don&rsquo;t weigh
                  anything, so each item gets a typical weight: a match in its title first, otherwise its category&rsquo;s average.
                </p>
                <p>
                  <strong className="font-semibold text-(--w-ink)">By title:</strong> {keywordPounds.map(([, lb, name]) => `${name} ${lb} lb`).join(" · ")}
                </p>
                <p>
                  <strong className="font-semibold text-(--w-ink)">By category:</strong>{" "}
                  {(Object.keys(categoryPounds) as Category[]).map((c) => `${categoryNames[c]} ${categoryPounds[c]} lb`).join(" · ")}
                </p>
                {!live ? <p>These are sample numbers until the database is set up.</p> : null}
              </div>
            </details>
          </>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[96px] animate-pulse rounded-2xl bg-(--w-tile)" />
            ))}
          </div>
        )}

        {/* Closing call, in the banner yellow */}
        <section className="mt-14 flex flex-col items-center gap-5 rounded-3xl bg-(--w-promo) px-6 py-10 text-center sm:flex-row sm:justify-between sm:px-10 sm:text-left">
          <div>
            <h2 className="text-[24px] font-semibold sm:text-[28px]">Moving out soon?</h2>
            <p className="mt-1 text-[16px] text-(--w-ink-2)">Your stuff has another semester in it. List it before you toss it.</p>
          </div>
          <Link href="/sell/new" className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-(--w-ink) px-6 text-[16px] font-semibold text-white hover:bg-black ${w.focus}`}>
            List something
            <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </V9Frame>
  );
}
