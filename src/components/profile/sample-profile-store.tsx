"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { avatarFor } from "@/lib/market/avatars";

import { useMarket } from "../market/market-store";
import { DAY, ME } from "../seller/seller-data";
import {
  BIO_MAX,
  RATING_WINDOW,
  REPLY_MAX,
  REVIEW_MAX,
  medianReplyMins,
  salesFrom,
  summaryOf,
  type GoogleInfo,
  type MyProfile,
  type Person,
  type ProfileEvent,
  type ProfileEventType,
  type Rating,
  type Role,
  type Sale,
} from "./people";
import { ProfileCtx, type ProfileStore, type ToRate } from "./profile-context";
import { seedProfiles, type ProfileData } from "./sample-profiles";

// Profiles, ratings, review replies and reports, blocks, and the rating event log, for this browser (used when the
// app has no Supabase keys).
// SAMPLE DATA ONLY: starts from sample-profiles.ts and is saved in localStorage next to the market store (which it
// reads for listings, sales and messages). "Reset sample data" on /sell resets both. Replaced by Supabase tables
// (docs/decisions.md, 2026-10-19).

const KEY = "kenyon-market:profiles-v1";


function load(): ProfileData | null {
  try {
    const raw = localStorage.getItem(KEY);
    const d = raw ? (JSON.parse(raw) as ProfileData) : null;
    return d?.version === 1 && d.people && Array.isArray(d.ratings) ? d : null;
  } catch {
    return null;
  }
}

function save(d: ProfileData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // Full or blocked storage: keep working for this visit.
  }
}

const blankMe: MyProfile = { firstName: null, photo: "google", classYear: null, dorm: null, bio: "", joinedAt: 0 };
const noGoogle: GoogleInfo = { firstName: null, lastInitial: null, photo: null };
let counter = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function SampleProfileProvider({ children }: { children: ReactNode }) {
  const market = useMarket();
  const [data, setData] = useState<ProfileData | null>(null);
  const [google, setGoogleState] = useState<GoogleInfo>(noGoogle);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- saved data lives in the browser, so it's read after mount */
    setData(load() ?? seedProfiles(Date.now()));
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      const next = load();
      if (next) setData(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (data) save(data);
  }, [data]);

  const change = useCallback((f: (d: ProfileData) => ProfileData) => setData((d) => (d ? f(d) : d)), []);
  const log = useCallback(
    (type: ProfileEventType, payload: ProfileEvent["payload"]) => change((d) => ({ ...d, events: [...d.events, { type, at: Date.now(), payload }].slice(-500) })),
    [change],
  );

  const seeded = data ?? null;
  const me = seeded?.me ?? blankMe;
  const ratings = useMemo(() => seeded?.ratings ?? [], [seeded]);
  const blocked = useMemo(() => seeded?.blocked ?? [], [seeded]);
  const sales = useMemo(() => salesFrom(market.listings, seeded?.pastSales ?? []), [market.listings, seeded]);

  // Names the market knows (sellers, buyers in threads, bidders), for people the sample profiles don't list.
  const names = useMemo(() => {
    const m = new Map<string, string>();
    const add = (id?: string, n?: string) => id && n && id !== ME && m.set(id, n);
    for (const l of market.listings) {
      add(l.sellerId, l.sellerName);
      add(l.soldTo, l.soldToName);
      l.bids.forEach((b) => add(b.by, b.name));
    }
    market.threads.forEach((t) => add(t.otherId, t.otherName));
    return m;
  }, [market.listings, market.threads]);

  const myName = useMemo(() => {
    const first = (me.firstName ?? google.firstName ?? "").trim();
    if (!first) return "You";
    return google.lastInitial ? `${first} ${google.lastInitial}.` : first;
  }, [me.firstName, google]);

  const person = useCallback(
    (id: string): Person => {
      if (id === ME) {
        const photo = (me.photo === "google" ? google.photo : me.photo) ?? avatarFor(ME);
        return { id: ME, name: myName, photo, classYear: me.classYear, dorm: me.dorm, bio: me.bio, joinedAt: me.joinedAt, replyMins: medianReplyMins(market.threads) };
      }
      const known = seeded?.people[id];
      if (known) return known.photo ? known : { ...known, photo: avatarFor(id) };
      const name = names.get(id) ?? id.split("-").map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : `${w.toUpperCase()}.`)).join(" ");
      return { id, name, photo: avatarFor(id), classYear: null, dorm: null, bio: "", joinedAt: (seeded?.me.joinedAt ?? 0) + 3 * DAY, replyMins: null };
    },
    [me, google.photo, myName, market.threads, seeded, names],
  );

  const myRating = useCallback((saleId: string) => ratings.find((r) => r.saleId === saleId && r.from === ME), [ratings]);

  const toRateOf = useCallback(
    (s: Sale, now: number): ToRate | null => {
      const role: Role | null = s.sellerId === ME ? "buyer" : s.buyerId === ME ? "seller" : null; // the other side's role
      if (!role || s.sellerId === s.buyerId) return null;
      const deadline = s.at + RATING_WINDOW;
      if (now > deadline || ratings.some((r) => r.saleId === s.id && r.from === ME)) return null;
      return { sale: s, otherId: role === "seller" ? s.sellerId : s.buyerId, otherRole: role, deadline };
    },
    [ratings],
  );

  const now = market.now ?? 0;
  const pending = useMemo(
    () =>
      sales
        .map((s) => toRateOf(s, now))
        .filter((x): x is ToRate => !!x)
        .sort((a, b) => a.deadline - b.deadline),
    [sales, toRateOf, now],
  );

  const setGoogle = useCallback(
    (g: GoogleInfo) => setGoogleState((x) => (x.firstName === g.firstName && x.lastInitial === g.lastInitial && x.photo === g.photo ? x : g)),
    [],
  );

  const store: ProfileStore = {
    ready: !!data && market.now !== null,
    me,
    google,
    setGoogle,
    knows: (id) => id === ME || !!seeded?.people[id] || names.has(id),
    person,
    myAvatar: avatarFor(ME),
    sales,
    ratings,
    summary: (id, role) => summaryOf(ratings, id, role),
    replyMins: (id) => person(id).replyMins,
    myRating,
    toRate: (saleId) => pending.find((p) => p.sale.id === saleId) ?? null,
    pending,

    rate: (saleId, stars, tags, text) => {
      const s = sales.find((x) => x.id === saleId);
      const t = Date.now();
      const open = s ? toRateOf(s, t) : null;
      if (!s || !open || stars < 1 || stars > 5) return;
      const body = text.trim().slice(0, REVIEW_MAX);
      const r: Rating = { id: uid("r"), saleId, item: s.title, from: ME, to: open.otherId, toRole: open.otherRole, stars: Math.round(stars), tags, text: body, at: t };
      change((d) => ({ ...d, ratings: [r, ...d.ratings] }));
      log("rating_submitted", {
        sale_id: saleId,
        listing_id: s.listingId,
        rater_role: open.otherRole === "seller" ? "buyer" : "seller",
        rated_role: open.otherRole,
        stars: r.stars,
        tags,
        has_text: !!body,
        text_length: body.length,
        sale_price: s.price,
        hours_since_sale: Math.round(((t - s.at) / 3_600_000) * 10) / 10,
      });
    },

    reply: (ratingId, text) => {
      const body = text.trim().slice(0, REPLY_MAX);
      const r = ratings.find((x) => x.id === ratingId);
      if (!body || !r || r.to !== ME || r.reply) return;
      const t = Date.now();
      change((d) => ({ ...d, ratings: d.ratings.map((x) => (x.id === ratingId ? { ...x, reply: { text: body, at: t } } : x)) }));
      log("review_replied", { rating_id: ratingId, stars: r.stars, hours_since_review: Math.round((t - r.at) / 3_600_000) });
    },

    report: (ratingId, reason) => {
      if (seeded?.reports.some((x) => x.ratingId === ratingId)) return;
      change((d) => ({ ...d, reports: [...d.reports, { ratingId, reason, at: Date.now() }] }));
      log("review_reported", { rating_id: ratingId, reason });
    },
    reported: (ratingId) => !!seeded?.reports.some((x) => x.ratingId === ratingId),

    blocked,
    isBlocked: (id) => blocked.includes(id),
    block: (id) => {
      if (id === ME || blocked.includes(id)) return;
      change((d) => ({ ...d, blocked: [...d.blocked, id] }));
      log("user_blocked", { other_id: id });
    },
    unblock: (id) => {
      if (!blocked.includes(id)) return;
      change((d) => ({ ...d, blocked: d.blocked.filter((x) => x !== id) }));
      log("user_unblocked", { other_id: id });
    },

    updateMe: async (p) => {
      const next = { ...p };
      if (typeof next.bio === "string") next.bio = next.bio.trim().slice(0, BIO_MAX);
      if (typeof next.firstName === "string") next.firstName = next.firstName.trim().slice(0, 30) || null;
      change((d) => ({ ...d, me: { ...d.me, ...next } }));
      log("profile_updated", { fields: Object.keys(p) });
      return null;
    },

    // One profile_viewed event per profile per visit to that page (the page calls this once on mount).
    logView: (id) => log("profile_viewed", { profile_id: id, own: id === ME }),

    events: seeded?.events ?? [],
    reset: () => setData(seedProfiles(Date.now())),
  };

  return <ProfileCtx.Provider value={store}>{children}</ProfileCtx.Provider>;
}
