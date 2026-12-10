"use client";

import { Ban, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { sellerIdOf, shortDate, type Role, type Sale } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME, coverOf } from "@/components/seller/seller-data";
import { V10Avatar } from "./v10-avatar";
import { ListingPhoto } from "@/components/v8/listing-photo";

import { useV10Base } from "./use-v10-base";
import { V10Card } from "./v10-card";
import { V10ListingModal } from "./v10-listing-modal";
import { V10MessagePerson } from "./v10-message-person";
import { v } from "./v10-ui";
import { V10BlockButton } from "./v10-block-button";
import { V10PendingRatings } from "./v10-pending-ratings";
import { V10RatingLine } from "./v10-rating-line";
import { V10ReviewsSection } from "./v10-reviews-section";
import { V10VerifiedBadge } from "./v10-verified-badge";

type Section = "listings" | "sold" | "reviews";

// /v2/u/[id] and /v2/u/me in the v10 look (same contents as v8/profile-page.tsx): the photo, name with the verified
// check, rating · class year · dorm, the bio and one button (Message, or Edit profile on your own); trades to rate on
// your own; then Listings / Sold / Reviews tabs and a quiet Block link at the bottom. ?tab=sold|reviews opens a tab.
export function V10ProfilePage({ id }: { id: string }) {
  const base = useV10Base();
  const { now, listings, signedIn } = useMarket();
  const router = useRouter();
  const { ready, knows, person, sales, ratings, summary, isBlocked, unblock, logView } = useProfiles();
  const [current, setCurrent] = useState<Section>("listings");
  const [role, setRole] = useState<Role>("seller");
  const [logged, setLogged] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || logged === id) return;
    logView(id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembers that this visit was logged
    setLogged(id);
  }, [ready, id, logged, logView]);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opens the tab named in the address once
    if (t === "sold" || t === "reviews") setCurrent(t);
  }, []);

  const go = (s: Section) => {
    setCurrent(s);
    window.history.replaceState(null, "", s === "listings" ? window.location.pathname : `${window.location.pathname}?tab=${s}`);
  };

  if (!ready || now === null) {
    return (
      <div aria-hidden="true" className="flex items-center gap-4">
        <div className="size-16 animate-pulse rounded-full bg-zinc-100" />
        <div className="h-7 w-56 animate-pulse rounded-md bg-zinc-100" />
      </div>
    );
  }
  if (!knows(id)) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
        <p className="text-sm font-medium">We couldn&rsquo;t find that profile.</p>
        <Link href={base || "/"} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
          See what&rsquo;s for sale
        </Link>
      </div>
    );
  }

  const p = person(id);
  const mine = id === ME;
  const first = mine ? "you" : p.name.split(" ")[0];
  const up = listings.filter((l) => sellerIdOf(l) === id && (l.status === "active" || l.status === "free")).sort((a, b) => b.listedAt - a.listedAt);
  const unnamed: Sale[] = listings
    .filter((l) => l.status === "sold" && !l.soldTo && sellerIdOf(l) === id)
    .map((l) => ({
      id: l.id,
      listingId: l.id,
      title: l.title,
      category: l.category,
      photo: l.photos[0] ?? null,
      price: l.soldFor ?? 0,
      sellerId: id,
      buyerId: "",
      at: l.changedAt ?? l.endsAt,
    }));
  const handedOver = [...sales.filter((s) => s.sellerId === id), ...unnamed].sort((a, b) => b.at - a.at);
  const reviews = ratings.filter((r) => r.to === id);
  const asSeller = summary(id, "seller");
  const asBuyer = summary(id, "buyer");
  const blocked = !mine && isBlocked(id);
  const facts = [p.classYear ? `Class of ${p.classYear}` : null, p.dorm].filter(Boolean);
  const tabs: { key: Section; label: string; count: number }[] = [
    { key: "listings", label: "Listings", count: up.length },
    { key: "sold", label: "Sold", count: handedOver.length },
    { key: "reviews", label: "Reviews", count: reviews.length },
  ];
  const openListing = (lid: string) => {
    if (!signedIn && process.env.NODE_ENV !== "development") router.push(`/login?next=${encodeURIComponent(`${base}/listings/${lid}`)}`);
    else setOpen(lid);
  };

  return (
    <div>
      <section aria-labelledby="v10-profile-name" className={`${v.card} flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center`}>
        <V10Avatar name={p.name} photo={p.photo} size={64} />
        <div className="min-w-0 flex-1">
          <h1 id="v10-profile-name" className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            {p.name}
            <V10VerifiedBadge size={18} />
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            <V10RatingLine summary={asSeller} label="seller rating" />
            {facts.map((f) => (
              <span key={f}> · {f}</span>
            ))}
          </p>
          {p.bio ? <p className="mt-2 max-w-xl text-sm text-zinc-700">{p.bio}</p> : null}
        </div>
        <div className="shrink-0">
          {mine ? (
            <Link href={`${base}/profile/edit`} className={`${v.btn} ${v.outline} ${v.md}`}>
              <Pencil aria-hidden="true" />
              Edit profile
            </Link>
          ) : (
            <V10MessagePerson id={p.id} name={p.name} />
          )}
        </div>
      </section>

      {blocked ? (
        <div className="mt-6 rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
          <p className="text-sm font-medium">You blocked {first}.</p>
          <p className="mt-1 text-sm text-zinc-500">Their listings are hidden from you, and neither of you can message the other.</p>
          <button type="button" onClick={() => unblock(id)} className={`${v.btn} ${v.outline} ${v.md} mt-4`}>
            <Ban aria-hidden="true" />
            Unblock {first}
          </button>
        </div>
      ) : (
        <>
          {mine ? (
            <div className="mt-4">
              <V10PendingRatings />
            </div>
          ) : null}

          <div role="tablist" aria-label="Profile" className="mt-6 flex gap-6 border-b border-zinc-200">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`v10-tab-${t.key}`}
                aria-selected={current === t.key}
                aria-controls="v10-profile-panel"
                onClick={() => go(t.key)}
                className={`-mb-px h-10 border-b-2 text-sm font-medium transition-colors ${current === t.key ? "border-zinc-900 text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-900"} ${v.focus}`}
              >
                {t.label} <span className="text-zinc-400">{t.count}</span>
              </button>
            ))}
          </div>

          <div id="v10-profile-panel" role="tabpanel" aria-labelledby={`v10-tab-${current}`} className="pt-5">
            {current === "listings" ? (
              up.length ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                  {up.map((l) => (
                    <V10Card key={l.id} item={l} now={now} onOpen={openListing} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-sm text-zinc-500">{mine ? "You have nothing listed right now." : "Nothing listed right now."}</p>
                  {mine ? (
                    <Link href={`${base}/sell/new`} className={`${v.btn} ${v.outline} ${v.sm}`}>
                      List something
                    </Link>
                  ) : null}
                </div>
              )
            ) : current === "sold" ? (
              handedOver.length ? (
                <ul className={`${v.card} divide-y divide-zinc-100 overflow-hidden`}>
                  {handedOver.map((s) => {
                    const body = (
                      <>
                        <span className="relative size-10 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100">
                          <ListingPhoto {...coverOf({ photos: s.photo ? [s.photo] : [] })} title={s.title} category={s.category} sizes="40px" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm">{s.title}</span>
                        <span className="shrink-0 text-right text-xs">
                          <span className={`block text-sm font-medium ${s.price ? "" : "text-(--w-free)"}`}>{s.price ? `$${s.price}` : "Free"}</span>
                          <span className="block text-zinc-500">{shortDate(s.at)}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={s.id}>
                        {s.listingId ? (
                          <Link href={`${base}/listings/${s.listingId}`} className={`flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 ${v.focus}`}>
                            {body}
                          </Link>
                        ) : (
                          <div className="flex items-center gap-3 px-4 py-2.5">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-zinc-500">{mine ? "You haven’t sold anything yet." : "Nothing sold yet."}</p>
              )
            ) : (
              <div>
                <V10ReviewsSection role={role} onRole={setRole} reviews={reviews} asSeller={asSeller} asBuyer={asBuyer} first={first} />
              </div>
            )}
          </div>

          {mine ? null : (
            <div className="mt-12 border-t border-zinc-200 pt-5 [&_button]:text-sm">
              <V10BlockButton id={id} name={p.name} quiet />
            </div>
          )}
        </>
      )}

      {open ? <V10ListingModal id={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
