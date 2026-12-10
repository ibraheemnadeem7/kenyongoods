"use client";

import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";

import { useImpact } from "@/components/market/use-impact";
import { MINI_FRIDGE_LB, categoryPounds, keywordPounds, milestoneOf } from "@/lib/market/impact";
import { categoryNames } from "@/lib/market/filters";
import type { Category } from "@/lib/market/listings";

import { CategoryIcon } from "./category-icon";
import { ClearOutBox } from "./clear-out-box";
import { CountUp } from "./count-up";
import { ImpactFeed } from "./impact-feed";
import { ImpactHills } from "./impact-hills";
import { V9Frame } from "@/components/v9/v9-frame";

const orangeBtn =
  "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-impact-orange px-8 text-[18px] font-black text-white shadow-[0_6px_20px_rgba(220,88,42,0.35)] outline-none transition-colors hover:bg-impact-orange-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const sectionTitle = "text-[28px] font-black uppercase leading-8 text-impact-navy sm:text-[36px] sm:leading-10";

// /impact: how much Kenyon has kept out of the dumpster by passing things on (docs/theme-spec-v8.md section 6).
// Its own look, modeled on teamtrees.org (2026-11-07): Montserrat, an orange banner, a starry campus illustration
// behind a giant counter, orange pill buttons, navy headings. The site frame (v9 sidebar, top bar, footer) stays in the app's style.
export function ImpactPage({ email }: { email: string | null }) {
  const { impact, now, live } = useImpact();

  const milestone = impact ? milestoneOf(impact.pounds) : null;
  const fridges = impact ? Math.round(impact.pounds / MINI_FRIDGE_LB) : 0;
  const topCat = impact?.categories[0]?.pounds ?? 1;

  return (
    <V9Frame email={email}>
      <div className="-mx-4 sm:-mx-8">
        <div className="flex flex-1 flex-col font-impact">
          {milestone ? (
            <p className="bg-impact-orange px-4 py-3 text-center text-[14px] font-medium text-white sm:text-[16px]">
              🎉 We passed {milestone} kept out of the dumpster!{" "}
              <a href="#feed" className="font-bold underline underline-offset-4 hover:no-underline">
                See the top dorms →
              </a>
            </p>
          ) : null}

          {/* The big counter over the campus illustration (public/impact: tall art on phones, wide from sm) */}
          <section
            aria-labelledby="impact-title"
            className="relative flex min-h-[640px] flex-col items-center bg-impact-navy bg-[url(/impact/hero-tall.webp)] bg-cover bg-bottom px-5 pb-56 pt-14 text-center text-white sm:min-h-[720px] sm:bg-[url(/impact/hero-wide.webp)] sm:pb-64 sm:pt-20 lg:min-h-[780px]"
          >
            <p className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-white/50 bg-white/10 px-5 text-[14px] font-bold tracking-[0.02em] backdrop-blur-sm sm:text-[16px]">
              <span aria-hidden="true">♻️</span>
              #KEEPITATKENYON
            </p>
            <h1 id="impact-title" className="mt-8">
              <span className="block text-[72px] font-black leading-none tracking-[-0.02em] tabular-nums sm:text-[120px] lg:text-[148px]">
                {impact ? <CountUp value={impact.pounds} /> : <span className="opacity-40">0</span>}
              </span>
              <span className="mt-4 block text-[20px] font-black uppercase leading-7 tracking-[0.02em] sm:text-[32px] sm:leading-10">
                Pounds kept out of the dumpster, thanks to you
              </span>
            </h1>
            <p className="mt-5 max-w-[620px] text-[18px] font-medium leading-8 sm:text-[22px] sm:leading-9">
              {impact
                ? `Kenyon students are passing their stuff on instead of tossing it. That's as heavy as ${fridges.toLocaleString("en-US")} mini fridges.`
                : "Adding it all up…"}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="#feed" className={orangeBtn}>
                <MapPin className="size-5" aria-hidden="true" />
                See the top dorms
              </a>
              <Link
                href="/sell/new"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border-2 border-white px-8 text-[18px] font-bold text-white outline-none transition-colors hover:bg-white hover:text-impact-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                List something
              </Link>
            </div>
            {!live ? <p className="mt-6 text-[13px] font-medium text-white/70">Sample numbers for now</p> : null}
          </section>

          <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 sm:px-10">
            {impact ? (
              <>
                {/* Three numbers, under the hills so the illustration stays whole */}
                <dl className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                  {[
                    { label: "Things passed on", value: impact.items.toLocaleString("en-US"), cat: "furniture" as Category },
                    { label: "Given away free", value: impact.freeItems.toLocaleString("en-US"), cat: "clothing" as Category },
                    { label: "Kept between students", value: `$${impact.dollars.toLocaleString("en-US")}`, cat: "electronics" as Category },
                  ].map((t) => (
                    <div
                      key={t.label}
                      className="grid grid-cols-[auto_1fr] items-center gap-x-4 rounded-[20px] bg-white px-5 py-4 shadow-[0_12px_40px_rgba(31,53,87,0.14)] sm:flex sm:flex-col sm:py-6 sm:text-center"
                    >
                      <span className="row-span-2">
                        <CategoryIcon category={t.cat} size={56} tone="bg-[#eef3e4]" />
                      </span>
                      <dt className="order-last text-[13px] sm:mt-2 sm:text-[14px] font-bold uppercase tracking-[0.04em] text-km-text-3">{t.label}</dt>
                      <dd className="text-[32px] font-black sm:mt-3 sm:text-[40px] leading-none tabular-nums text-impact-navy">{t.value}</dd>
                    </div>
                  ))}
                </dl>

                {/* Join box and leaderboard */}
                <div className="mt-20 grid grid-cols-1 items-start gap-12 lg:grid-cols-[400px_1fr] lg:gap-16">
                  <div className="min-w-0 lg:sticky lg:top-24">
                    <ClearOutBox />
                  </div>
                  <ImpactFeed impact={impact} now={now!} />
                </div>

                {/* By category */}
                <section aria-labelledby="by-cat" className="mt-24 text-center">
                  <h2 id="by-cat" className={sectionTitle}>
                    What&rsquo;s getting a second life
                  </h2>
                  <ul className="mt-8 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
                    {impact.categories.map((c) => (
                      <li key={c.category} className="flex items-center gap-4 rounded-[20px] bg-[#f5f7fa] p-5">
                        <CategoryIcon category={c.category} size={56} tone="bg-white" />
                        <div className="min-w-0 flex-1">
                          <p className="flex justify-between gap-3 text-[16px] font-bold text-impact-navy">
                            <span>{categoryNames[c.category]}</span>
                            <span className="font-black tabular-nums">{c.pounds.toLocaleString("en-US")} lb</span>
                          </p>
                          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
                            <div className="h-full rounded-full bg-impact-leaf-light" style={{ width: `${Math.max(4, (c.pounds / topCat) * 100)}%` }} />
                          </div>
                          <p className="mt-1 text-[14px] font-medium text-km-text-3">{c.items} things</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* How we count */}
                <details className="mx-auto mt-12 max-w-[800px] rounded-[20px] border-2 border-[#e3e8ef] p-5">
                  <summary className="cursor-pointer text-[16px] font-bold text-impact-navy outline-none focus-visible:outline-2 focus-visible:outline-impact-navy">
                    How we count
                  </summary>
                  <div className="mt-3 space-y-3 text-[15px] font-medium leading-6 text-km-text-2">
                    <p>
                      Something counts once it finds a new owner: sold, or given away and picked up. Listings still for sale don&rsquo;t count. We don&rsquo;t
                      weigh anything, so each item gets a typical weight: a match in its title first, otherwise its category&rsquo;s average.
                    </p>
                    <p>
                      <strong className="font-bold text-impact-navy">By title:</strong> {keywordPounds.map(([, lb, name]) => `${name} ${lb} lb`).join(" · ")}
                    </p>
                    <p>
                      <strong className="font-bold text-impact-navy">By category:</strong>{" "}
                      {(Object.keys(categoryPounds) as Category[]).map((c) => `${categoryNames[c]} ${categoryPounds[c]} lb`).join(" · ")}
                    </p>
                    {!live ? <p>These are sample numbers until the database is set up.</p> : null}
                  </div>
                </details>
              </>
            ) : (
              <div className="mt-12 grid gap-4 sm:grid-cols-3" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-[160px] rounded-[20px] bg-km-skeleton motion-safe:animate-[km-pulse_1.6s_ease-in-out_infinite]" />
                ))}
              </div>
            )}

            {/* Closing call */}
            <section className="mt-24 rounded-[24px] bg-impact-navy px-6 py-14 text-center text-white">
              <h2 className="text-[28px] font-black uppercase leading-8 sm:text-[40px] sm:leading-[48px]">Moving out soon?</h2>
              <p className="mx-auto mt-3 max-w-[480px] text-[18px] font-medium leading-7 text-white/85">
                Your stuff has another semester in it. List it before you toss it.
              </p>
              <Link href="/sell/new" className={`mt-8 ${orangeBtn}`}>
                List something
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </section>
          </main>

          <ImpactHills />
        </div>
      </div>
    </V9Frame>
  );
}
