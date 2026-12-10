"use client";

import { Ban } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMarket } from "../market/market-store";
import { ME } from "../seller/seller-data";
import { sellerIdOf, type Role, type Sale } from "./people";
import { PendingRatings } from "./pending-ratings";
import { ProfileCard } from "./profile-card";
import { ProfileListings } from "./profile-listings";
import { ProfileReviews } from "./profile-reviews";
import { ProfileSold } from "./profile-sold";
import { useProfiles } from "./profile-store";

type Tab = "listings" | "sold" | "reviews";

// /u/[id] (and /u/me for your own): the profile card on the left; on the right, trades you can still rate (your
// own profile only) and three tabs: Listings, Sold and Reviews. ?tab=sold or ?tab=reviews opens on that tab.
export function ProfilePage({ id }: { id: string }) {
  const { now, listings } = useMarket();
  const { ready, knows, person, sales, ratings, summary, isBlocked, unblock, logView } = useProfiles();
  const [tab, setTab] = useState<Tab>("listings");
  const [role, setRole] = useState<Role>("seller");

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address after mount
    if (t === "sold" || t === "reviews") setTab(t);
  }, []);

  // One profile_viewed event per visit to a profile.
  const [logged, setLogged] = useState<string | null>(null);
  useEffect(() => {
    if (!ready || logged === id) return;
    logView(id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembers that this visit was logged
    setLogged(id);
  }, [ready, id, logged, logView]);

  const pick = (t: Tab) => {
    setTab(t);
    window.history.replaceState(null, "", t === "listings" ? window.location.pathname : `${window.location.pathname}?tab=${t}`);
  };

  if (!ready || now === null) {
    return (
      <div className="grid gap-8 pt-8 lg:grid-cols-[340px_1fr]" aria-hidden="true">
        <div className="h-[520px] animate-pulse rounded-2xl bg-[#f7f6f4]" />
        <div className="h-80 animate-pulse rounded-2xl bg-[#f7f6f4]" />
      </div>
    );
  }

  const p = person(id);
  const mine = id === ME;
  if (!knows(id)) {
    return (
      <div className="mx-auto mt-12 max-w-[640px] rounded-2xl bg-[#f7f6f4] px-6 py-12 text-center">
        <p className="text-[16px] font-medium text-ink">We couldn&rsquo;t find that profile.</p>
        <Link href="/" className="mt-3 inline-flex text-[15px] font-semibold text-plum underline-offset-4 hover:underline">
          See what&rsquo;s for sale
        </Link>
      </div>
    );
  }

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

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "listings", label: "Listings", count: up.length },
    { key: "sold", label: "Sold", count: handedOver.length },
    { key: "reviews", label: "Reviews", count: reviews.length },
  ];

  return (
    <div className="grid items-start gap-6 pt-6 sm:pt-8 lg:grid-cols-[340px_1fr] lg:gap-10">
      <div className="lg:sticky lg:top-24">
        <ProfileCard
          p={p}
          asSeller={asSeller}
          asBuyer={asBuyer}
          sold={handedOver.filter((s) => s.price > 0).length}
          gaveAway={handedOver.filter((s) => s.price === 0).length}
          onReviews={(r) => {
            setRole(r);
            pick("reviews");
          }}
        />
      </div>

      <div className="min-w-0">
        {mine ? <PendingRatings /> : null}

        {blocked ? (
          <div className="rounded-2xl bg-[#f7f6f4] px-6 py-10 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-white">
              <Ban className="size-5 text-[#3f3a4b]" aria-hidden="true" />
            </span>
            <p className="mt-3 text-[16px] font-medium text-ink">You blocked {first}.</p>
            <p className="mx-auto mt-1 max-w-[380px] text-[14px] text-[#5c566b]">Their listings are hidden from you, and neither of you can message the other.</p>
            <button type="button" onClick={() => unblock(id)} className="mt-4 inline-flex h-10 items-center rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum">
              Unblock {first}
            </button>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Profile" className="flex gap-6 border-b border-black/[0.08]">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  id={`tab-${t.key}`}
                  aria-selected={tab === t.key}
                  aria-controls="profile-panel"
                  onClick={() => pick(t.key)}
                  className={`-mb-px flex h-11 items-center gap-1.5 border-b-2 text-[15px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum ${
                    tab === t.key ? "border-ink text-ink" : "border-transparent text-[#5c566b] hover:text-ink"
                  }`}
                >
                  {t.label}
                  <span className="rounded-full bg-[#f3f1ee] px-1.5 text-[12px] font-semibold tabular-nums text-[#3f3a4b]">{t.count}</span>
                </button>
              ))}
            </div>
            <div id="profile-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-5">
              {tab === "listings" ? <ProfileListings items={up} now={now} mine={mine} /> : null}
              {tab === "sold" ? <ProfileSold items={handedOver} mine={mine} /> : null}
              {tab === "reviews" ? <ProfileReviews role={role} onRole={setRole} reviews={reviews} asSeller={asSeller} asBuyer={asBuyer} first={mine ? "you" : first} /> : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
