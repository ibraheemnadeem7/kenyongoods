"use client";

import { ChevronDown, MapPin } from "lucide-react";
import { useState } from "react";

import { areas, type Area } from "@/lib/market/filters";

import { CheckRow } from "./check-row";
import { Popover } from "./popover";

export type PickupCounts = { areas: Record<Area, number>; dorms: { key: string; count: number }[] };

// "Pickup near" in the header (docs/theme-spec-v8.md 5.1): Any, the three campus areas (combinable) and single
// dorms under "Pick a dorm", each with a count. Books have no dorm, so any pickup filter leaves them out.
export function PickupMenu({
  picked,
  dorms,
  counts,
  onAreas,
  onDorms,
}: {
  picked: Area[];
  dorms: string[];
  counts: PickupCounts;
  onAreas: (a: Area[]) => void;
  onDorms: (d: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [showDorms, setShowDorms] = useState(dorms.length > 0);
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const names = [...areas.filter((a) => picked.includes(a.key)).map((a) => a.label), ...dorms];
  const value = names.length === 0 ? "Anywhere" : names.length === 1 ? names[0] : `${names[0]} +${names.length - 1}`;
  const any = names.length === 0;

  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      label="Pickup near"
      width="w-80"
      trigger={
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex h-11 items-center gap-1.5 rounded-full px-2 text-[16px] font-medium text-km-ink outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink sm:h-10"
        >
          <MapPin className="size-5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">
            <span className="hidden lg:inline">Pickup near: </span>
            <span className="lg:hidden">Pickup: </span>
            {value}
          </span>
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </button>
      }
    >
      <div role="menu" aria-label="Pickup near">
        <CheckRow
          kind="radio"
          label="Anywhere"
          on={any}
          onClick={() => {
            onAreas([]);
            onDorms([]);
          }}
        />
        {areas.map((a) => (
          <CheckRow key={a.key} label={a.label} count={counts.areas[a.key]} on={picked.includes(a.key)} onClick={() => onAreas(toggle(picked, a.key))} />
        ))}
        <div className="mx-3 my-1 border-t border-km-line" />
        <button
          type="button"
          aria-expanded={showDorms}
          onClick={() => setShowDorms((v) => !v)}
          className="flex h-11 w-full items-center rounded-km-input px-3 text-left text-[16px] font-medium text-km-ink underline-offset-4 outline-none hover:underline focus-visible:bg-km-fill"
        >
          {showDorms ? "Hide dorms" : "Pick a dorm"}
        </button>
        {showDorms
          ? counts.dorms.map((d) => <CheckRow key={d.key} label={d.key} count={d.count} on={dorms.includes(d.key)} onClick={() => onDorms(toggle(dorms, d.key))} />)
          : null}
      </div>
    </Popover>
  );
}
