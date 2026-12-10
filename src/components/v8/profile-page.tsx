"use client";

import { Ban } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf, shortDate, type Role, type Sale } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, coverOf } from "@/components/seller/seller-data";

import { EmptyState } from "./empty-state";
import { V9Card } from "@/components/v9/v9-card";
import { ListingPhoto } from "./listing-photo";
import { PendingRatings } from "./pending-ratings";
import { ProfileHeader } from "./profile-header";
import { ReviewsSection } from "./reviews-section";
import { BlockButton } from "./block-button";
import { ui } from "./ui";

type Section = "listings" | "sold" | "reviews";

// /u/[id] and /u/me (docs/feature-inventory.md 4.9, docs/theme-spec-v8.md 5.11), kept minimal (2026-11-08): the
// header, then three underlined tabs (Listings, Sold, Reviews) showing one at a time, and a quiet "Block" link at
// the bottom. ?tab=sold or ?tab=reviews opens that tab.
export function ProfilePage({ id }: { id: string }) {
  const { now, listings } = useMarket();
  const { ready, knows, person, sales, ratings, summary, isBlocked, unblock, logView } = useProfiles();
  const [current, setCurrent] = useState<Section>("listings");
  const [role, setRole] = useState<Role>("seller");

  // One profile_viewed event per visit to a profile.
  const [logged, setLogged] = useState<string | null>(null);
  useEffect(() => {
    if (!ready || logged === id) return;
    logView(id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembers that this visit was logged
    setLogged(id);
  }, [ready, id, logged, logView]);

  const loaded = ready && now !== null;
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opens the tab named in the address once
    if (t === "sold" || t === "reviews") setCurrent(t);
  }, []);

  const go = (s: Section) => {
    setCurrent(s);
    window.history.replaceState(null, "", s === "listings" ? window.location.pathname : `${window.location.pathname}?tab=${s}`);
  };

  if (!loaded) {
    return (
      <div aria-hidden="true" className="pt-6 motion-safe:animate-[km-pulse_1.2s_ease-in-out_infinite]">
        <div className="flex items-center gap-5">
          <div className="size-24 rounded-full bg-km-skeleton" />
          <div className="h-8 w-64 rounded-full bg-km-skeleton" />
        </div>
      </div>
    );
  }

  if (!knows(id)) {
    return (
      <EmptyState
        title="We couldn't find that profile."
        action={
          <Link href="/" className={ui.secondaryPill}>
            See what&rsquo;s for sale
          </Link>
        }
      />
    );
  }

  const p = person(id);
  const mine = id === ME;
  const first = mine ? "you" : p.name.split(" ")[0];
  const up = listings.filter((l) => sellerIdOf(l) === id && (l.status === "active" || l.status === "free")).sort((a, b) => b.listedAt - a.listedAt);
  // Sold with a known buyer (rateable), plus your own items marked sold to someone not on the market.
  const unnamed: Sale[] = listings
    .filter((l) => l.status === "sold" && !l.soldTo && sellerIdOf(l) === id)
    .map((l) => ({ id: l.id, listingId: l.id, title: l.title, category: l.category, photo: l.photos[0] ?? null, price: l.soldFor ?? 0, sellerId: id, buyerId: "", at: l.changedAt ?? l.endsAt }));
  const handedOver = [...sales.filter((s) => s.sellerId === id), ...unnamed].sort((a, b) => b.at - a.at);
  const reviews = ratings.filter((r) => r.to === id);
  const asSeller = summary(id, "seller");
  const asBuyer = summary(id, "buyer");
  const blocked = !mine && isBlocked(id);
  const tabs: { key: Section; label: string; count: number }[] = [
    { key: "listings", label: "Listings", count: up.length },
    { key: "sold", label: "Sold", count: handedOver.length },
    { key: "reviews", label: "Reviews", count: reviews.length },
  ];

  return (
    <div className="pt-8">
      <ProfileHeader p={p} asSeller={asSeller} />

      {blocked ? (
        <div className="mt-10">
          <EmptyState
            title={`You blocked ${first}.`}
            line="Their listings are hidden from you, and neither of you can message the other."
            action={
              <button type="button" onClick={() => unblock(id)} className={ui.secondaryPill}>
                <Ban className="size-4" aria-hidden="true" />
                Unblock {first}
              </button>
            }
          />
        </div>
      ) : (
        <>
          {mine ? (
            <div className="mt-8">
              <PendingRatings />
            </div>
          ) : null}

          <div role="tablist" aria-label="Profile" className="mt-10 flex gap-8 border-b border-km-line">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={current === t.key}
                aria-controls="profile-panel"
                onClick={() => go(t.key)}
                className={`-mb-px h-12 border-b-2 text-[16px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-km-ink ${
                  current === t.key ? "border-km-ink text-km-ink" : "border-transparent text-km-text-3 hover:text-km-ink"
                }`}
              >
                {t.label} <span className="text-km-text-3">{t.count}</span>
              </button>
            ))}
          </div>

          <div id="profile-panel" role="tabpanel" aria-labelledby={`tab-${current}`} className="pt-6">
            {current === "listings" ? (
              up.length ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                  {up.map((l) => (
                    <V9Card key={l.id} item={l} now={now!} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <p className="text-[16px] text-km-text-3">{mine ? "You have nothing listed right now." : "Nothing listed right now."}</p>
                  {mine ? (
                    <Link href="/sell/new" className={ui.secondaryPill}>
                      List something
                    </Link>
                  ) : null}
                </div>
              )
            ) : current === "sold" ? (
              handedOver.length ? (
                <ul className="divide-y divide-km-line">
                  {handedOver.map((s) => {
                    const body = (
                      <>
                        <span className="relative size-14 shrink-0 overflow-hidden rounded-km-input bg-km-fill">
                          <ListingPhoto {...coverOf({ photos: s.photo ? [s.photo] : [] })} title={s.title} category={s.category} sizes="56px" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[16px]">{s.title}</span>
                        <span className="shrink-0 text-right text-[14px]">
                          <span className={`block font-medium ${s.price ? "" : "text-km-green"}`}>{s.price ? `$${s.price}` : "Free"}</span>
                          <span className="block text-km-text-3">{shortDate(s.at)}</span>
                        </span>
                      </>
                    );
                    const row = "flex items-center gap-4 py-3";
                    return (
                      <li key={s.id}>
                        {s.listingId ? (
                          <Link href={`/listings/${s.listingId}`} className={`${row} -mx-2 rounded-km-input px-2 outline-none transition-colors hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink`}>
                            {body}
                          </Link>
                        ) : (
                          <div className={row}>{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-[16px] text-km-text-3">{mine ? "You haven’t sold anything yet." : "Nothing sold yet."}</p>
              )
            ) : (
              <ReviewsSection role={role} onRole={setRole} reviews={reviews} asSeller={asSeller} asBuyer={asBuyer} first={first} />
            )}
          </div>

          {mine ? null : (
            <div className="mt-16 border-t border-km-line pt-6">
              <BlockButton id={id} name={p.name} quiet />
            </div>
          )}
        </>
      )}
    </div>
  );
}
