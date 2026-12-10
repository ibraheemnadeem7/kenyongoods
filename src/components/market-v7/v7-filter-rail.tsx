"use client";

import { Gavel, Gift, LayoutGrid, Plus, Tag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { Category } from "@/lib/market/listings";
import { areas, bands, categoryNames, kinds, type Area, type Kind, type PriceBand } from "@/lib/market/filters";

export type RailCounts = {
  kind: Record<Kind, number>;
  cats: Record<Category, number>;
  areas: Record<Area, number>;
  dorms: { key: string; count: number }[]; // most items first
  price: Record<PriceBand, number>;
};

const kindIcon = { all: LayoutGrid, buy: Tag, auction: Gavel, free: Gift } as const;
const areaShort: Record<Area, string> = { north: "North", south: "South", firstyear: "First-year" };
const label = "mb-1 px-3 text-[12px] font-semibold text-[#5c566b]";
const divider = "my-2 border-t border-black/[0.07]";

// The buying page's left side (2026-10-17, option A on the design canvas), in the same panel as the seller
// sidebar: Sell something on top, then Type as nav rows with icons and counts, compact Category checkboxes,
// Pickup near chips (campus areas, and single dorms under "Dorms"), and a Price menu.
// On phones it opens from the Filters button above the results.
export function V7FilterRail({
  kind,
  cats,
  areas: picked,
  dorms,
  price,
  counts,
  onKind,
  onCats,
  onAreas,
  onDorms,
  onPrice,
}: {
  kind: Kind;
  cats: Category[];
  areas: Area[];
  dorms: string[];
  price: PriceBand;
  counts: RailCounts;
  onKind: (k: Kind) => void;
  onCats: (c: Category[]) => void;
  onAreas: (a: Area[]) => void;
  onDorms: (d: string[]) => void;
  onPrice: (p: PriceBand) => void;
}) {
  const [showDorms, setShowDorms] = useState(dorms.length > 0);
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const chip = (on: boolean) =>
    `flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum ${
      on ? "bg-ink font-medium text-white" : "bg-white text-ink ring-1 ring-black/15 hover:ring-black/30"
    }`;
  const anyPickup = !dorms.length && !picked.length;

  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-[#fbfaf9] p-3 ring-1 ring-black/[0.06]">
      <Link
        href="/sell/new"
        className="mb-2 flex h-11 items-center justify-center gap-2 rounded-xl bg-plum px-4 text-[15px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
      >
        <Plus className="size-4" strokeWidth={2.5} aria-hidden="true" />
        Sell something
      </Link>

      <div role="radiogroup" aria-label="Type" className="flex flex-col gap-0.5">
        {kinds.map((k) => {
          const on = kind === k.key;
          const Icon = kindIcon[k.key];
          return (
            <button
              key={k.key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onKind(k.key)}
              className={`flex h-10 items-center gap-2.5 rounded-xl px-3 text-left text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum ${
                on ? "bg-[#ede5ff] font-semibold text-[#3b1a7a]" : "text-ink hover:bg-[#f3f1ee]"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">{k.label}</span>
              <span className={`text-[13px] tabular-nums ${on ? "text-[#5b21b6]" : "text-[#5c566b]"}`}>{counts.kind[k.key]}</span>
            </button>
          );
        })}
      </div>

      <div className={divider} />
      <fieldset>
        <legend className={label}>Category</legend>
        {(Object.keys(categoryNames) as Category[]).map((c) => (
          <label key={c} className="flex h-[30px] cursor-pointer items-center gap-2 rounded-lg px-3 text-[13px] text-ink hover:bg-[#f3f1ee]">
            <input type="checkbox" checked={cats.includes(c)} onChange={() => onCats(toggle(cats, c))} className="size-3.5 accent-[#6d28d9]" />
            <span className="flex-1">{categoryNames[c]}</span>
            <span className="text-[12px] tabular-nums text-[#5c566b]">{counts.cats[c]}</span>
          </label>
        ))}
      </fieldset>

      <div className={divider} />
      <fieldset>
        <legend className={label}>Pickup near</legend>
        <div className="flex flex-wrap gap-1.5 px-2 pt-1">
          <button
            type="button"
            aria-pressed={anyPickup}
            onClick={() => {
              onDorms([]);
              onAreas([]);
            }}
            className={chip(anyPickup)}
          >
            Any
          </button>
          {areas.map((a) => (
            <button
              key={a.key}
              type="button"
              aria-pressed={picked.includes(a.key)}
              aria-label={`${a.label}, ${counts.areas[a.key]} items`}
              onClick={() => onAreas(toggle(picked, a.key))}
              className={chip(picked.includes(a.key))}
            >
              {areaShort[a.key]}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={showDorms}
          onClick={() => setShowDorms((v) => !v)}
          className="mt-1.5 px-3 text-[12px] font-semibold text-plum outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum"
        >
          {showDorms ? "Hide dorms" : "Pick a dorm"}
        </button>
        {showDorms ? (
          <div className="flex flex-wrap gap-1.5 px-2 pt-1.5">
            {counts.dorms.map((d) => (
              <button key={d.key} type="button" aria-pressed={dorms.includes(d.key)} onClick={() => onDorms(toggle(dorms, d.key))} className={chip(dorms.includes(d.key))}>
                {d.key}
                <span className={`tabular-nums ${dorms.includes(d.key) ? "text-white/70" : "text-[#5c566b]"}`}>{d.count}</span>
              </button>
            ))}
          </div>
        ) : null}
      </fieldset>

      <div className={divider} />
      <label className="block px-3 pb-1">
        <span className="mb-1 block text-[12px] font-semibold text-[#5c566b]">Price</span>
        <select
          value={price}
          onChange={(e) => onPrice(e.target.value as PriceBand)}
          className="h-9 w-full rounded-lg bg-white px-2 text-[13px] text-ink ring-1 ring-black/15 outline-none focus:ring-2 focus:ring-plum"
        >
          {bands.map((b) => (
            <option key={b.key} value={b.key}>
              {b.label} ({counts.price[b.key]})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
