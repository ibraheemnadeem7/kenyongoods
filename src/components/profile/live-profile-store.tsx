"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { avatarFor, isAvatarPath } from "@/lib/market/avatars";
import { createClient } from "@/lib/supabase/client";
import { blobOf, errorText, fileTag, nameOf } from "@/lib/supabase/people";

import { useMarket } from "../market/market-store";
import { ME } from "../seller/seller-data";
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
  type Rating,
  type Role,
  type Sale,
} from "./people";
import { ProfileCtx, type ProfileStore, type ToRate } from "./profile-context";

// Profiles, ratings, review replies and reports, and blocks from Supabase (supabase/migrations/0001). Sales come from
// the market store's sold listings. The research events for this feature are written by the database (ratings,
// replies, reports, blocks) or through log_event (profile_viewed, profile_updated).


const AVATARS = "avatars";

type ProfileRow = {
  id: string;
  first_name: string | null;
  last_initial: string | null;
  photo_mode: "google" | "upload" | "none" | "avatar"; // avatar: one of public/avatars (migration 0003)
  photo_path: string | null;
  class_year: number | null;
  dorm: string | null;
  bio: string;
  created_at: string;
};

type RatingRow = {
  id: string;
  listing_id: string;
  from_id: string;
  to_id: string;
  to_role: Role;
  stars: number;
  tags: string[];
  body: string;
  reply_body: string | null;
  reply_at: string | null;
  created_at: string;
  listing: { title: string } | null;
};

const blankMe: MyProfile = { firstName: null, photo: "google", classYear: null, dorm: null, bio: "", joinedAt: 0 };
const noGoogle: GoogleInfo = { firstName: null, lastInitial: null, photo: null };

export function LiveProfileProvider({ children }: { children: ReactNode }) {
  const market = useMarket();
  const [supabase] = useState(createClient);
  const [uid, setUid] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [rows, setRows] = useState<ProfileRow[]>([]);
  const [ratingRows, setRatingRows] = useState<RatingRow[]>([]);
  const [reports, setReports] = useState<string[]>([]);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [google, setGoogleState] = useState<GoogleInfo>(noGoogle);
  const uidRef = useRef<string | null>(null);

  const avatarUrl = useCallback((path: string) => supabase.storage.from(AVATARS).getPublicUrl(path).data.publicUrl, [supabase]);
  const photoOf = useCallback(
    (r: ProfileRow) => (r.photo_mode === "none" || !r.photo_path ? null : r.photo_mode === "upload" ? avatarUrl(r.photo_path) : r.photo_path),
    [avatarUrl],
  );

  const refresh = useCallback(
    async (me: string | null) => {
      if (!me) {
        setRows([]);
        setRatingRows([]);
        setReports([]);
        setBlockedIds([]);
        setLoaded(true);
        return;
      }
      const [p, r, rep, b] = await Promise.all([
        supabase.from("profiles").select("id, first_name, last_initial, photo_mode, photo_path, class_year, dorm, bio, created_at"),
        supabase
          .from("ratings")
          .select("id, listing_id, from_id, to_id, to_role, stars, tags, body, reply_body, reply_at, created_at, listing:listings(title)")
          .order("created_at", { ascending: false }),
        supabase.from("review_reports").select("rating_id").eq("reporter_id", me),
        supabase.from("blocks").select("blocked_id").eq("blocker_id", me),
      ]);
      if (!p.error && p.data) setRows(p.data as ProfileRow[]);
      if (!r.error && r.data) setRatingRows(r.data as unknown as RatingRow[]);
      if (!rep.error && rep.data) setReports(rep.data.map((x) => x.rating_id as string));
      if (!b.error && b.data) setBlockedIds(b.data.map((x) => x.blocked_id as string));
      setLoaded(true);
    },
    [supabase],
  );

  useEffect(() => {
    let alive = true;
    const start = async () => {
      const { data } = await supabase.auth.getUser();
      if (!alive) return;
      const me = data.user?.id ?? null;
      uidRef.current = me;
      setUid(me);
      await refresh(me);
    };
    void start();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const next = session?.user.id ?? null;
      if (next === uidRef.current) return;
      uidRef.current = next;
      setUid(next);
      void refresh(next);
    });
    const tick = window.setInterval(() => void refresh(uidRef.current), 120_000);
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
      window.clearInterval(tick);
    };
  }, [supabase, refresh]);

  const who = useCallback((id: string) => (id === uid ? ME : id), [uid]);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const mine = uid ? byId.get(uid) : undefined;

  const me: MyProfile = useMemo(
    () =>
      mine
        ? {
            firstName: mine.first_name,
            photo: mine.photo_mode === "google" ? "google" : mine.photo_mode === "none" ? null : photoOf(mine),
            classYear: mine.class_year,
            dorm: mine.dorm,
            bio: mine.bio,
            joinedAt: Date.parse(mine.created_at),
          }
        : blankMe,
    [mine, photoOf],
  );

  const ratings: Rating[] = useMemo(
    () =>
      ratingRows.map((r) => ({
        id: r.id,
        saleId: r.listing_id,
        item: r.listing?.title ?? "an item",
        from: who(r.from_id),
        to: who(r.to_id),
        toRole: r.to_role,
        stars: r.stars,
        tags: r.tags,
        text: r.body,
        at: Date.parse(r.created_at),
        reply: r.reply_body ? { text: r.reply_body, at: Date.parse(r.reply_at ?? r.created_at) } : undefined,
      })),
    [ratingRows, who],
  );

  const blocked = useMemo(() => blockedIds.map(who), [blockedIds, who]);
  const sales = useMemo(() => salesFrom(market.listings, []), [market.listings]);

  // Names the market knows (sellers, buyers, bidders, people in your threads), for anyone without a readable profile.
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
    const initial = mine?.last_initial ?? google.lastInitial;
    return initial ? `${first} ${initial}.` : first;
  }, [me.firstName, google, mine]);

  const person = useCallback(
    (id: string): Person => {
      if (id === ME) {
        const photo = (me.photo === "google" ? (google.photo ?? (mine?.photo_mode === "google" ? mine.photo_path : null)) : me.photo) ?? avatarFor(uid ?? ME);
        return { id: ME, name: myName, photo, classYear: me.classYear, dorm: me.dorm, bio: me.bio, joinedAt: me.joinedAt, replyMins: medianReplyMins(market.threads) };
      }
      const r = byId.get(id);
      if (r) return { id, name: nameOf(r), photo: photoOf(r) ?? avatarFor(id), classYear: r.class_year, dorm: r.dorm, bio: r.bio, joinedAt: Date.parse(r.created_at), replyMins: null };
      return { id, name: names.get(id) ?? "Kenyon student", photo: avatarFor(id), classYear: null, dorm: null, bio: "", joinedAt: 0, replyMins: null };
    },
    [me, google.photo, mine, myName, market.threads, byId, photoOf, names, uid],
  );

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

  const reload = () => void refresh(uid);

  const store: ProfileStore = {
    ready: loaded && market.now !== null,
    me,
    google,
    setGoogle,
    knows: (id) => id === ME || byId.has(id) || names.has(id),
    person,
    myAvatar: avatarFor(uid ?? ME),
    sales,
    ratings,
    summary: (id, role) => summaryOf(ratings, id, role),
    replyMins: (id) => person(id).replyMins,
    myRating: (saleId) => ratings.find((r) => r.saleId === saleId && r.from === ME),
    toRate: (saleId) => pending.find((p) => p.sale.id === saleId) ?? null,
    pending,

    rate: (saleId, stars, tags, text) => {
      const s = sales.find((x) => x.id === saleId);
      const open = s ? toRateOf(s, Date.now()) : null;
      if (!s || !open || stars < 1 || stars > 5) return;
      void supabase
        .from("ratings")
        .insert({ listing_id: saleId, to_id: open.otherId, to_role: open.otherRole, stars: Math.round(stars), tags, body: text.trim().slice(0, REVIEW_MAX) })
        .then(reload);
    },

    reply: (ratingId, text) => {
      const body = text.trim().slice(0, REPLY_MAX);
      const r = ratings.find((x) => x.id === ratingId);
      if (!body || !r || r.to !== ME || r.reply) return;
      void supabase.from("ratings").update({ reply_body: body }).eq("id", ratingId).then(reload);
    },

    report: (ratingId, reason) => {
      if (reports.includes(ratingId)) return;
      setReports((x) => [...x, ratingId]);
      void supabase.from("review_reports").insert({ rating_id: ratingId, reason }).then(reload);
    },
    reported: (ratingId) => reports.includes(ratingId),

    blocked,
    isBlocked: (id) => blocked.includes(id),
    block: (id) => {
      if (id === ME || blocked.includes(id)) return;
      setBlockedIds((x) => [...x, id]);
      void supabase.from("blocks").insert({ blocked_id: id }).then(reload);
    },
    unblock: (id) => {
      if (!blocked.includes(id)) return;
      setBlockedIds((x) => x.filter((b) => b !== id));
      void supabase.from("blocks").delete().eq("blocked_id", id).then(reload);
    },

    updateMe: async (p) => {
      if (!uid) return "Sign in to edit your profile.";
      const patch: Record<string, unknown> = {};
      if ("firstName" in p) patch.first_name = (p.firstName ?? "").trim().slice(0, 30) || null;
      if ("classYear" in p) patch.class_year = p.classYear;
      if ("dorm" in p) patch.dorm = p.dorm;
      if (typeof p.bio === "string") patch.bio = p.bio.trim().slice(0, BIO_MAX);
      if ("photo" in p) {
        if (p.photo === "google") Object.assign(patch, { photo_mode: "google", photo_path: google.photo ?? mine?.photo_path ?? null });
        else if (p.photo === null) Object.assign(patch, { photo_mode: "none" });
        else if (p.photo && isAvatarPath(p.photo)) Object.assign(patch, { photo_mode: "avatar", photo_path: p.photo });
        else if (p.photo?.startsWith("data:")) {
          const path = `${uid}/avatar-${fileTag()}.jpg`;
          const up = await supabase.storage.from(AVATARS).upload(path, await blobOf(p.photo), { contentType: "image/jpeg" });
          if (up.error) return "Your photo didn't upload. Try again.";
          Object.assign(patch, { photo_mode: "upload", photo_path: path });
        }
      }
      const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
      if (error) return errorText(error);
      void supabase.rpc("log_event", { kind: "profile_updated", payload: { fields: Object.keys(p) } });
      await refresh(uid);
      return null;
    },

    logView: (id) => {
      if (uid) void supabase.rpc("log_event", { kind: "profile_viewed", payload: { own: id === ME } });
    },

    events: [],
    reset: () => {},
  };

  return <ProfileCtx.Provider value={store}>{children}</ProfileCtx.Provider>;
}
