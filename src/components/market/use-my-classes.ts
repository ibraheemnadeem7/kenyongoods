"use client";

import { useCallback, useEffect, useState } from "react";

// PROTOTYPE (2026-11-09): the classes you picked in Books, and which ones you asked to be told about or said you
// need a book for. Saved in this browser only. The real version is a table in the database, and "Notify me" sends a
// message when someone lists a book for that class (docs/decisions.md 2026-11-09).

const KEY = "kenyon-market:my-classes-v1";
export const MAX_CLASSES = 6;

type Saved = { classes: string[]; notify: string[]; need: string[] };
const empty: Saved = { classes: [], notify: [], need: [] };

function read(): Saved {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    return v && Array.isArray(v.classes) ? { ...empty, ...v } : empty;
  } catch {
    return empty;
  }
}

export function useMyClasses() {
  const [s, setS] = useState<Saved>(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load what this browser saved, once
    setS(read());
    setReady(true);
  }, []);

  const save = useCallback((next: Saved) => {
    setS(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // storage full or blocked: keep it for this visit only
    }
  }, []);

  const toggle = (list: string[], code: string) => (list.includes(code) ? list.filter((c) => c !== code) : [...list, code]);

  return {
    ready,
    classes: s.classes,
    notify: s.notify,
    need: s.need,
    add: (code: string) => {
      if (s.classes.includes(code) || s.classes.length >= MAX_CLASSES) return;
      save({ ...s, classes: [...s.classes, code] });
    },
    remove: (code: string) =>
      save({ classes: s.classes.filter((c) => c !== code), notify: s.notify.filter((c) => c !== code), need: s.need.filter((c) => c !== code) }),
    toggleNotify: (code: string) => save({ ...s, notify: toggle(s.notify, code) }),
    toggleNeed: (code: string) => save({ ...s, need: toggle(s.need, code) }),
  };
}
