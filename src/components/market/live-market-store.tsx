"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { createClient } from "@/lib/supabase/client";
import { blobOf, errorText, fileTag, nameOf, type ProfileName } from "@/lib/supabase/people";

import type { Category } from "@/lib/market/listings";
import type { Curve } from "@/lib/market/price-schedule";
import { DAY, ME, currentPrice, lowestOf, minNextBid, topBid, type MarketListing } from "../seller/seller-data";
import { MarketCtx, type Store } from "./market-context";
import type { Thread } from "./thread-types";

// The marketplace from Supabase (supabase/migrations/0001 and 0002): listings with their photos and bids, and your
// message threads. Reads go straight to the tables (row level security decides what you can see); writes are plain
// inserts and updates that the database's triggers check, so a refused action comes back as an error to show.
// Prices come from the database (current_price, set by the price job); nothing here decides one (CLAUDE.md rule 1).
// New messages and bids arrive live; everything else refreshes every minute and when you come back to the tab.

const BUCKET = "listing-photos";

type ListingRow = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category: Category;
  condition: string | null;
  pickup: string | null;
  format: "buy" | "auction";
  start_price: number;
  floor_price: number;
  curve: Curve;
  after_end: "free" | "remove";
  current_price: number;
  status: "active" | "free" | "sold" | "removed" | "expired";
  listed_at: string;
  ends_at: string;
  status_changed_at: string | null;
  sold_to: string | null;
  sold_for: number | null;
  view_count: number;
  listing_photos: { storage_path: string; position: number }[];
  bids: { amount: number; bidder_id: string; created_at: string; bidder: ProfileName }[];
  seller: ProfileName;
  buyer: ProfileName;
};

const LISTING_COLUMNS =
  "id, seller_id, title, description, category, condition, pickup, format, start_price, floor_price, curve, after_end, current_price, status, " +
  "listed_at, ends_at, status_changed_at, sold_to, sold_for, view_count, listing_photos(storage_path, position), " +
  "bids(amount, bidder_id, created_at, bidder:profiles(first_name, last_initial)), " +
  "seller:profiles!listings_seller_id_fkey(first_name, last_initial), buyer:profiles!listings_sold_to_fkey(first_name, last_initial)";

type ThreadRow = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  buyer_read_at: string;
  seller_read_at: string;
  messages: { id: string; sender_id: string; body: string; created_at: string; automatic: boolean }[];
  buyer: ProfileName;
  seller: ProfileName;
};

type LineRow = { thread_id: string; listing_id: string; place: number; line_size: number };

const THREAD_COLUMNS =
  "id, listing_id, buyer_id, seller_id, buyer_read_at, seller_read_at, messages(id, sender_id, body, created_at, automatic), " +
  "buyer:profiles!threads_buyer_id_fkey(first_name, last_initial), seller:profiles!threads_seller_id_fkey(first_name, last_initial)";

const ms = (s: string | null) => (s ? Date.parse(s) : undefined);

function toListing(r: ListingRow, me: string | null, url: (path: string) => string): MarketListing | null {
  if (r.status === "removed" || r.status === "expired") return null;
  const who = (id: string) => (id === me ? ME : id);
  return {
    id: r.id,
    sellerId: who(r.seller_id),
    sellerName: r.seller_id === me ? "You" : nameOf(r.seller),
    title: r.title,
    category: r.category,
    condition: r.condition ?? "",
    where: r.pickup ?? "",
    description: r.description,
    photos: [...r.listing_photos].sort((a, b) => a.position - b.position).map((p) => url(p.storage_path)),
    format: r.format,
    startPrice: r.start_price,
    floor: r.floor_price,
    curve: r.curve,
    afterEnd: r.after_end,
    listedAt: Date.parse(r.listed_at),
    endsAt: Date.parse(r.ends_at),
    status: r.status,
    views: r.view_count,
    messages: 0,
    bids: [...r.bids]
      .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
      .map((b) => ({ amount: b.amount, by: who(b.bidder_id), name: b.bidder_id === me ? "You" : nameOf(b.bidder), at: Date.parse(b.created_at) })),
    soldFor: r.sold_for ?? undefined,
    soldTo: r.sold_to ? who(r.sold_to) : undefined,
    soldToName: r.sold_to ? (r.sold_to === me ? "You" : nameOf(r.buyer)) : undefined,
    changedAt: ms(r.status_changed_at),
    price: r.current_price,
  };
}

function toThread(r: ThreadRow, me: string): Thread {
  const buying = r.buyer_id === me;
  return {
    id: r.id,
    listingId: r.listing_id,
    role: buying ? "buying" : "selling",
    otherId: buying ? r.seller_id : r.buyer_id,
    otherName: nameOf(buying ? r.seller : r.buyer),
    messages: [...r.messages]
      .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
      .map((m) => ({ id: m.id, from: m.sender_id === me ? "me" : "them", body: m.body, at: Date.parse(m.created_at), auto: m.automatic || undefined })),
    readAt: Date.parse(buying ? r.buyer_read_at : r.seller_read_at),
  };
}

export function LiveMarketProvider({ children }: { children: ReactNode }) {
  const [supabase] = useState(createClient);
  const [uid, setUid] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [rows, setRows] = useState<ListingRow[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [justListed, setJustListed] = useState<string | null>(null);
  const uidRef = useRef<string | null>(null);
  const viewed = useRef(new Set<string>());

  const url = useCallback((path: string) => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, [supabase]);

  // Your threads. Before 0007_line.sql has run, messages have no `automatic` column: then ask without it.
  const loadThreads = useCallback(async () => {
    const res = await supabase.from("threads").select(THREAD_COLUMNS).order("created_at", { ascending: false });
    if (!res.error) return res;
    return supabase.from("threads").select(THREAD_COLUMNS.replace(", automatic", "")).order("created_at", { ascending: false });
  }, [supabase]);

  // Everything you can see (threads and places in line only when signed in).
  const refresh = useCallback(async () => {
    const me = uidRef.current;
    const [ls, ts, line] = await Promise.all([
      supabase.from("listings").select(LISTING_COLUMNS).order("created_at", { ascending: false }).limit(500),
      me ? loadThreads() : Promise.resolve({ data: [], error: null }),
      // Your place in line in each conversation (0007_line.sql). Missing until that migration runs: then no numbers.
      me ? supabase.rpc("line_positions") : Promise.resolve({ data: [], error: null }),
    ]);
    if (!ls.error && ls.data) setRows(ls.data as unknown as ListingRow[]);
    if (!ts.error && ts.data && me) {
      const places = new Map(((line.error ? [] : line.data) as LineRow[] | null ?? []).map((p) => [p.thread_id, p]));
      setThreads(
        (ts.data as unknown as ThreadRow[]).map((r) => {
          const t = toThread(r, me);
          const p = places.get(t.id);
          return p ? { ...t, place: p.place, lineSize: t.role === "selling" ? p.line_size : undefined } : t;
        }),
      );
    }
    if (!me) setThreads([]);
    setNow(Date.now());
  }, [supabase, loadThreads]);

  // Who's signed in, then the first load; reload whenever that changes.
  useEffect(() => {
    let alive = true;
    const start = async () => {
      const { data } = await supabase.auth.getUser();
      if (!alive) return;
      uidRef.current = data.user?.id ?? null;
      setUid(uidRef.current);
      await refresh();
    };
    void start();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const next = session?.user.id ?? null;
      if (next === uidRef.current) return;
      uidRef.current = next;
      setUid(next);
      void refresh();
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, refresh]);

  // Live: new messages and bids. Also refresh every minute (price job, other people's listings) and on return to the tab.
  useEffect(() => {
    let timer: number | undefined;
    const soon = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void refresh(), 300);
    };
    const channel = supabase
      .channel("market")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, soon)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "bids" }, soon)
      .subscribe();
    const tick = window.setInterval(() => void refresh(), 60_000);
    const clock = window.setInterval(() => setNow((n) => (n === null ? n : Date.now())), 30_000);
    const onFocus = () => document.visibilityState === "visible" && soon();
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(tick);
      window.clearInterval(clock);
      document.removeEventListener("visibilitychange", onFocus);
      void supabase.removeChannel(channel);
    };
  }, [supabase, refresh, uid]);

  const listings = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of threads) {
      if (t.role !== "selling") continue;
      counts.set(t.listingId, (counts.get(t.listingId) ?? 0) + t.messages.filter((m) => m.from === "them").length);
    }
    return rows
      .map((r) => toListing(r, uid, url))
      .filter((l): l is MarketListing => !!l)
      .map((l) => (l.sellerId === ME ? { ...l, messages: counts.get(l.id) ?? 0 } : l));
  }, [rows, threads, uid, url]);

  const unread = useMemo(() => threads.reduce((n, t) => n + t.messages.filter((m) => m.from === "them" && m.at > t.readAt).length, 0), [threads]);

  // Upload any new photos (JPEG data URLs from the form) and return every photo's storage path, in order.
  const uploadPhotos = async (me: string, listingId: string, photos: string[]): Promise<{ paths: string[]; added: string[]; error: string | null }> => {
    const prefix = `${supabase.storage.from(BUCKET).getPublicUrl("").data.publicUrl}`;
    const paths: string[] = [];
    const added: string[] = [];
    for (const [i, p] of photos.entries()) {
      if (p.startsWith(prefix)) {
        paths.push(decodeURIComponent(p.slice(prefix.length)));
        continue;
      }
      if (!p.startsWith("data:")) continue;
      const path = `${me}/${listingId}/${i}-${fileTag()}.jpg`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, await blobOf(p), { contentType: "image/jpeg", upsert: false });
      if (error) {
        if (added.length) await supabase.storage.from(BUCKET).remove(added);
        return { paths, added: [], error: "A photo didn't upload. Check your connection and try again." };
      }
      paths.push(path);
      added.push(path);
    }
    return { paths, added, error: null };
  };

  const savePhotoRows = async (listingId: string, paths: string[]) => {
    const del = await supabase.from("listing_photos").delete().eq("listing_id", listingId);
    if (del.error) return errorText(del.error);
    if (!paths.length) return null;
    const ins = await supabase.from("listing_photos").insert(paths.map((storage_path, position) => ({ listing_id: listingId, storage_path, position })));
    return ins.error ? errorText(ins.error) : null;
  };

  const find = (id: string) => listings.find((l) => l.id === id);
  const update = async (id: string, patch: Record<string, unknown>) => {
    const { error } = await supabase.from("listings").update(patch).eq("id", id);
    if (error) return errorText(error);
    await refresh();
    return null;
  };

  const store: Store = {
    live: true,
    signedIn: !!uid,
    now,
    listings,
    threads,
    unread,
    justListed,
    clearJustListed: () => setJustListed(null),

    add: async (input, days) => {
      const me = uidRef.current;
      if (!me) return "Sign in to list something.";
      const id = crypto.randomUUID();
      const up = await uploadPhotos(me, id, input.photos);
      if (up.error) return up.error;
      const { error } = await supabase.from("listings").insert({
        id,
        title: input.title,
        description: input.description,
        category: input.category,
        condition: input.condition || null,
        pickup: input.where || null,
        format: input.format,
        start_price: input.startPrice,
        floor_price: input.format === "auction" ? 0 : input.floor,
        curve: input.curve,
        after_end: input.afterEnd,
        ends_at: new Date(Date.now() + days * DAY).toISOString(),
        ai_suggestion: input.aiRaw ?? null,
      });
      if (error) {
        if (up.added.length) await supabase.storage.from(BUCKET).remove(up.added);
        return errorText(error);
      }
      const photoError = await savePhotoRows(id, up.paths);
      await refresh();
      setJustListed(id);
      return photoError;
    },

    // Details always change. A new price plan starts again from today (restart) and a new length moves the end date,
    // unless the plan is locked (an auction with bids, or no longer for sale); the database checks that too.
    edit: async (id, input, { restart, days }) => {
      const me = uidRef.current;
      const l = find(id);
      if (!me || !l) return "This listing isn't yours to edit.";
      const locked = l.bids.length > 0 || l.status !== "active";
      const patch: Record<string, unknown> = {
        title: input.title,
        description: input.description,
        category: input.category,
        condition: input.condition || null,
        pickup: input.where || null,
      };
      if (!locked) {
        patch.after_end = input.afterEnd;
        if (restart) Object.assign(patch, { format: input.format, start_price: input.startPrice, floor_price: input.format === "auction" ? 0 : input.floor, curve: input.curve });
        if (days !== null) patch.ends_at = new Date(Date.now() + days * DAY).toISOString();
      }
      const { error } = await supabase.from("listings").update(patch).eq("id", id);
      if (error) return errorText(error);
      const up = await uploadPhotos(me, id, input.photos);
      if (up.error) return up.error;
      const photoError = await savePhotoRows(id, up.paths);
      // Photos that were taken off the listing.
      const gone = l.photos.map((p) => p.split(`/${BUCKET}/`)[1]).filter((p): p is string => !!p && !up.paths.includes(decodeURIComponent(p)));
      if (gone.length) await supabase.storage.from(BUCKET).remove(gone.map(decodeURIComponent));
      await refresh();
      return photoError;
    },

    markSold: async (id, buyer) => {
      const l = find(id);
      if (!l) return "This listing is gone.";
      const top = l.format === "auction" ? topBid(l) : null;
      const soldTo = top ? top.by : buyer?.id;
      return update(id, { status: "sold", sold_for: top ? top.amount : currentPrice(l, Date.now()), sold_to: soldTo && soldTo !== ME ? soldTo : null });
    },

    giveAway: async (id, to) => update(id, { status: "sold", sold_for: 0, sold_to: to && to.id !== ME ? to.id : null }),

    // Back to Buy now at the lowest price (or $1), with 3 more days before it turns free again.
    undoFree: async (id) => {
      const l = find(id);
      if (!l) return "This listing is gone.";
      const start = Math.max(1, lowestOf(l));
      return update(id, {
        status: "active",
        format: "buy",
        start_price: start,
        floor_price: Math.min(start, Math.max(0, l.floor - 1)),
        curve: l.format === "auction" ? "moderate" : l.curve,
        ends_at: new Date(Date.now() + 3 * DAY).toISOString(),
      });
    },

    remove: async (id) => update(id, { status: "removed" }),

    placeBid: async (id, amount) => {
      const l = find(id);
      if (!uidRef.current) return "Sign in to bid.";
      if (!l || l.format !== "auction") return "This listing isn't an auction.";
      if (l.sellerId === ME) return "You can't bid on your own listing.";
      if (!Number.isInteger(amount) || amount < minNextBid(l)) return `Bid at least $${minNextBid(l)}.`;
      if (amount > 9999) return "That's more than this market allows.";
      const { error } = await supabase.from("bids").insert({ listing_id: id, amount });
      if (error) return errorText(error);
      await refresh();
      return null;
    },

    openThread: async (listingId) => {
      const me = uidRef.current;
      const found = threads.find((t) => t.listingId === listingId && t.role === "buying");
      if (found) return found.id;
      const l = find(listingId);
      if (!me || !l || l.sellerId === ME) return null;
      const made = await supabase.from("threads").insert({ listing_id: listingId, seller_id: l.sellerId }).select("id").single();
      let id = made.data?.id as string | undefined;
      if (!id) {
        const again = await supabase.from("threads").select("id").eq("listing_id", listingId).eq("buyer_id", me).maybeSingle();
        id = again.data?.id as string | undefined;
      }
      await refresh();
      return id ?? null;
    },

    send: async (threadId, body) => {
      const text = body.trim().slice(0, 1000);
      if (!text) return null;
      const t = threads.find((x) => x.id === threadId);
      if (!t) return "This conversation is gone.";
      const { error } = await supabase.from("messages").insert({ thread_id: threadId, body: text });
      if (error) return errorText(error, "Your message didn't send. Try again.");
      await supabase.from("threads").update({ [t.role === "buying" ? "buyer_read_at" : "seller_read_at"]: new Date().toISOString() }).eq("id", threadId);
      await refresh();
      return null;
    },

    markRead: (threadId) => {
      const t = threads.find((x) => x.id === threadId);
      const last = t?.messages[t.messages.length - 1]?.at ?? 0;
      if (!t || t.readAt >= last) return;
      const at = Date.now();
      setThreads((ts) => ts.map((x) => (x.id === threadId ? { ...x, readAt: at } : x)));
      void supabase
        .from("threads")
        .update({ [t.role === "buying" ? "buyer_read_at" : "seller_read_at"]: new Date(at).toISOString() })
        .eq("id", threadId);
    },

    view: (listingId) => {
      if (!uidRef.current || viewed.current.has(listingId)) return;
      viewed.current.add(listingId);
      void supabase.rpc("record_view", { listing: listingId });
    },

    reset: () => {},
  };

  return <MarketCtx.Provider value={store}>{children}</MarketCtx.Provider>;
}
