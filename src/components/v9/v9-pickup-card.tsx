"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { areas, type Area } from "@/lib/market/filters";

import { w } from "./v9-ui";

// The tinted box under the wordmark (Weee!'s "SELECT STORE · Chinese"): where you can pick things up, all of campus
// or one campus area. Books have no dorm, so an area leaves them out (v8 rule). Phones use the pill in the top bar.
export function V9PickupCard({ picked, onPick }: { picked: Area | null; onPick: (a: Area | null) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const label = picked ? (areas.find((a) => a.key === picked)?.label ?? "All of campus") : "All of campus";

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

  const options: { key: Area | null; label: string }[] = [{ key: null, label: "All of campus" }, ...areas.map((a) => ({ key: a.key, label: a.label }))];

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-2.5 rounded-xl bg-(--w-tint) px-3 py-2.5 text-left transition-colors hover:bg-(--w-tint-strong) ${w.focus}`}
      >
        <ChevronDown className={`size-5 shrink-0 text-(--w-brand) transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-[11px] font-bold uppercase tracking-[0.06em] text-(--w-brand)">Pickup near</span>
          <span className="block truncate text-[19px] font-bold leading-6 text-(--w-brand)">{label}</span>
        </span>
      </button>
      {open ? (
        <ul role="listbox" aria-label="Pickup near" className="absolute inset-x-0 top-full z-40 mt-2 rounded-xl border border-(--w-line) bg-white p-1.5 shadow-(--w-shadow)">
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
