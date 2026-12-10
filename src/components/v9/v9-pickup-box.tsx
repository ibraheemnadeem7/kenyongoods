"use client";

import { Check, ChevronDown, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { areas, type Area } from "@/lib/market/filters";

import { w } from "./v9-ui";

// "Pickup near" next to the search (the same filter v8 had in its header): all of campus or one campus area. Books
// have no dorm, so an area leaves them out (v8 rule). The pill sits at the right edge of the top bar on phones and
// tablets, so the menu opens leftward from its right edge to stay on screen.
export function V9PickupBox({ picked, onPick }: { picked: Area | null; onPick: (a: Area | null) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const label = picked ? (areas.find((a) => a.key === picked)?.label ?? "Anywhere") : "Anywhere";

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const options: { key: Area | null; label: string }[] = [{ key: null, label: "Anywhere" }, ...areas.map((a) => ({ key: a.key, label: a.label }))];

  return (
    <div ref={box} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-12 items-center gap-2 rounded-full bg-(--w-tint) pl-3.5 pr-3 text-[15px] font-semibold text-(--w-brand) transition-colors hover:bg-(--w-tint-strong) ${w.focus}`}
      >
        <MapPin className="size-[18px]" aria-hidden="true" />
        <span className="sr-only sm:hidden">Pickup near: {label}</span>
        <span className="hidden max-w-[160px] truncate sm:inline">
          <span className="sr-only">Pickup near: </span>
          {label}
        </span>
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <ul role="listbox" aria-label="Pickup near" className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-(--w-line) bg-white p-1.5 shadow-(--w-shadow)">
          <li className="px-3 pb-1 pt-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-(--w-muted)">Pickup near</li>
          {options.map((o) => {
            const on = o.key === picked;
            return (
              <li key={o.label}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    onPick(o.key);
                    setOpen(false);
                  }}
                  className={`flex h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-[15px] ${on ? "bg-(--w-tint) font-bold text-(--w-brand)" : "text-(--w-ink) hover:bg-(--w-tile)"} ${w.focus}`}
                >
                  <span className="flex-1 truncate">{o.label}</span>
                  {on ? <Check className="size-4" aria-hidden="true" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
