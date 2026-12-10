"use client";

import { Package, Plus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Section } from "@/components/v8/category-row";
import type { Area } from "@/lib/market/filters";

import { V9PickupCard } from "./v9-pickup-card";
import { w } from "./v9-ui";
import { V9Wordmark } from "./v9-wordmark";

const sections: { key: Section; label: string; icon: string }[] = [
  { key: "dorm", label: "All items", icon: "furniture" }, // everything, books too (was Dorm stuff until 2026-12-09)
  { key: "books", label: "Books", icon: "books" },
  { key: "free", label: "Free", icon: "free" },
];

// The left column, like Weee!'s: wordmark, the Pickup near box, Search, a purple "Create a listing" button
// (opens /sell/new) with an outlined "Your listings" button under it (opens /sell), a hairline, then the three v8 sections (Dorm stuff, Books, Free) with their illustrations
// and counts. The picked item gets a purple pill; picking it again shows everything. Hidden below 1024px (the top
// bar has the pickup pill and the three sections there).
export function V9Sidebar({
  pickup,
  onPickup,
  onSearch,
  picked,
  onPick,
  counts,
  onHome,
}: {
  pickup: Area | null;
  onPickup: (a: Area | null) => void;
  onSearch: () => void;
  picked: Section | null;
  onPick: (s: Section | null) => void;
  counts?: Record<Section, number>;
  onHome?: () => void;
}) {
  const navRow = (on: boolean) =>
    `flex h-11 w-full items-center gap-3.5 rounded-xl px-3 text-left text-[18px] font-medium transition-colors ${on ? "bg-(--w-brand) text-white" : "text-(--w-ink) hover:bg-(--w-tile)"} ${w.focus}`;

  return (
    <nav aria-label="Browse" className="no-scrollbar sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col overflow-y-auto border-r border-(--w-line) bg-white px-4 pb-8 pt-6 lg:flex">
      <div className="px-1">
        <V9Wordmark onHome={onHome} />
      </div>
      <div className="mt-5">
        <V9PickupCard picked={pickup} onPick={onPickup} />
      </div>

      <ul className="mt-4 space-y-0.5">
        <li>
          <button type="button" onClick={onSearch} className={navRow(false)}>
            <Search className="size-[22px]" strokeWidth={2} aria-hidden="true" />
            Search
          </button>
        </li>
      </ul>

      <Link
        href="/sell/new"
        className={`mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-(--w-brand) px-4 text-[17px] font-semibold text-white transition-opacity hover:opacity-90 ${w.focus}`}
      >
        <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
        Create a listing
      </Link>
      <Link
        href="/sell"
        className={`mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-(--w-brand) bg-white px-4 text-[17px] font-semibold text-(--w-brand) transition-colors hover:bg-(--w-tint) ${w.focus}`}
      >
        <Package className="size-5" strokeWidth={2.25} aria-hidden="true" />
        Your listings
      </Link>

      <div className="mx-1 my-4 border-t border-(--w-line)" />

      <ul className="space-y-1">
        {sections.map((s) => {
          const on = picked === s.key;
          return (
            <li key={s.key}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onPick(on ? null : s.key)}
                className={`flex h-14 w-full items-center gap-3 rounded-xl px-2.5 text-left text-[18px] font-medium transition-colors ${on ? "bg-(--w-brand) text-white" : "text-(--w-ink) hover:bg-(--w-tile)"} ${w.focus}`}
              >
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${on ? "bg-white" : "bg-(--w-tile)"}`}>
                  <Image src={`/categories/${s.icon}.svg`} alt="" width={26} height={26} className="size-[26px]" unoptimized />
                </span>
                <span className="flex-1 truncate">{s.label}</span>
                {counts ? <span className={`text-[14px] font-medium tabular-nums ${on ? "text-white/80" : "text-(--w-muted)"}`}>{counts[s.key]}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
