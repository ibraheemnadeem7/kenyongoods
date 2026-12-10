"use client";

import { useCallback, useEffect, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { sampleBookRequests } from "@/lib/market/sample-book-requests";
import { createClient } from "@/lib/supabase/client";

export type BookRequest = {
  id: string;
  title: string;
  course: string | null;
  note: string | null;
  at: number; // when it was requested (ms)
  wants: number; // students who want it, the requester included
  mine: boolean; // you asked for it
  needToo: boolean; // you said "I need this too"
};

const KEY = "km-book-requests-v1";
const HOUR = 3_600_000;
type Saved = { mine: { id: string; title: string; course: string | null; note: string | null; at: number }[]; needToo: string[] };

const clean = (s: string | null | undefined, max: number) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  return t ? t : null;
};

// The class box is free text, so people type "none" or "n/a" when there's no class. Those aren't class codes:
// treat them as no class, so the card doesn't show a "NONE" tag.
const NO_CLASS = /^(none|n\/?a|no|na|-+|nil|null|no class|not for a class)$/i;
const cleanCourse = (s: string | null | undefined) => {
  const c = clean(s, 20);
  return c && !NO_CLASS.test(c) ? c.toUpperCase() : null;
};

// Book requests ("Requested books" under Books). Live: Supabase tables from migration 0005 (book_requests and
// book_request_votes); the database logs the research events. Sample mode: the sample requests plus your own,
// saved in this browser. add() returns an error to show, or null.
export function useV9BookRequests() {
  const { live, signedIn, now } = useMarket();
  const [rows, setRows] = useState<BookRequest[] | null>(null);
  const [saved, setSaved] = useState<Saved>({ mine: [], needToo: [] });
  const [failed, setFailed] = useState(false);

  // --- live ---
  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    const uid = auth.user?.id ?? null;
    const { data, error } = await supabase
      .from("book_requests")
      .select("id, requester_id, title, course, note, created_at, book_request_votes(user_id)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) {
      setFailed(true); // usually: migration 0005 hasn't been run yet
      setRows([]);
      return;
    }
    setFailed(false);
    setRows(
      (data ?? []).map((r) => {
        const votes = (r.book_request_votes as { user_id: string }[] | null) ?? [];
        return {
          id: r.id as string,
          title: r.title as string,
          course: cleanCourse(r.course as string | null),
          note: (r.note as string | null) ?? null,
          at: Date.parse(r.created_at as string),
          wants: votes.length + 1,
          mine: r.requester_id === uid,
          needToo: votes.some((v) => v.user_id === uid),
        };
      }),
    );
  }, []);

  useEffect(() => {
    if (!live) return;
    if (!signedIn) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- nothing to load signed out
      setRows([]);
      return;
    }
    void load();
  }, [live, signedIn, load]);

  // --- sample ---
  useEffect(() => {
    if (live) return;
    try {
      const raw = window.localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of saved sample requests after mount
      if (raw) setSaved(JSON.parse(raw) as Saved);
    } catch {
      /* storage blocked or bad data: start empty */
    }
  }, [live]);

  const persist = (next: Saved) => {
    setSaved(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* fine: kept for this visit */
    }
  };

  const sampleRows: BookRequest[] | null =
    now === null
      ? null
      : [
          ...saved.mine.map((m) => ({ ...m, wants: 1, mine: true, needToo: false })),
          ...sampleBookRequests.map((s) => {
            const needToo = saved.needToo.includes(s.id);
            return { id: s.id, title: s.title, course: s.course, note: s.note, at: now - s.hoursAgo * HOUR, wants: 1 + s.others + (needToo ? 1 : 0), mine: false, needToo };
          }),
        ];

  // Yours first (so you can see and remove them), then the most wanted, then the newest.
  const requests = (live ? rows : sampleRows)?.slice().sort((a, b) => Number(b.mine) - Number(a.mine) || b.wants - a.wants || b.at - a.at) ?? null;

  const add = async (title: string, course: string | null, note: string | null): Promise<string | null> => {
    const t = clean(title, 120);
    if (!t || t.length < 2) return "Add the book's title.";
    const c = cleanCourse(course);
    const n = clean(note, 140);
    if (!live) {
      persist({ ...saved, mine: [{ id: `my-${Date.now()}`, title: t, course: c, note: n, at: Date.now() }, ...saved.mine] });
      return null;
    }
    if (!signedIn) return "Sign in to request a book.";
    const { error } = await createClient().from("book_requests").insert({ title: t, course: c, note: n });
    if (error) return failed ? "Book requests aren't switched on yet (migration 0005)." : "That request didn't go through. Try again.";
    await load();
    return null;
  };

  const toggleNeed = async (id: string) => {
    if (!live) {
      persist({ ...saved, needToo: saved.needToo.includes(id) ? saved.needToo.filter((x) => x !== id) : [...saved.needToo, id] });
      return;
    }
    const r = rows?.find((x) => x.id === id);
    if (!r || r.mine) return;
    const supabase = createClient();
    if (r.needToo) await supabase.from("book_request_votes").delete().eq("request_id", id).eq("user_id", (await supabase.auth.getUser()).data.user?.id ?? "");
    else await supabase.from("book_request_votes").insert({ request_id: id });
    await load();
  };

  const remove = async (id: string) => {
    if (!live) {
      persist({ ...saved, mine: saved.mine.filter((m) => m.id !== id) });
      return;
    }
    await createClient().from("book_requests").delete().eq("id", id);
    await load();
  };

  return { requests, add, toggleNeed, remove, canUse: !live || signedIn, notReady: live && failed };
}
