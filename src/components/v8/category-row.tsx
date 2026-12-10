"use client";

import Image from "next/image";

import type { Category } from "@/lib/market/listings";
import { categoryNames, type Filters } from "@/lib/market/filters";

export type Section = "dorm" | "books" | "free";

// Every category except books: what students move in and out of dorms with.
export const dormCats = (Object.keys(categoryNames) as Category[]).filter((c) => c !== "books");

// Which of the three sections the filters are on, if any (decided 2026-11-07: Dorm stuff, Books, Free).
export function sectionOf(f: Pick<Filters, "cats" | "kind">): Section | null {
  if (f.kind === "free" && !f.cats.length) return "free";
  if (f.cats.length === 1 && f.cats[0] === "books") return "books";
  if (f.cats.length === dormCats.length && dormCats.every((c) => f.cats.includes(c))) return "dorm";
  return null;
}

const sections: { key: Section; label: string; icon: string }[] = [
  { key: "dorm", label: "Dorm stuff", icon: "furniture" },
  { key: "books", label: "Books", icon: "books" },
  { key: "free", label: "Free", icon: "free" },
];

// The three sections as illustrations with labels (docs/theme-spec-v8.md 5.3). The picked one sits on a yellow
// circle; tapping it again shows everything. Illustrations: Fluent Emoji (Flat), MIT license, in public/categories/.
export function CategoryRow({ picked, counts, onPick }: { picked: Section | null; counts: Record<Section, number>; onPick: (s: Section | null) => void }) {
  return (
    <div role="group" aria-label="Sections" className="flex gap-1">
      {sections.map((s) => {
        const on = picked === s.key;
        return (
          <button
            key={s.key}
            type="button"
            aria-pressed={on}
            aria-label={`${s.label}, ${counts[s.key]} items`}
            onClick={() => onPick(on ? null : s.key)}
            className="group flex w-[88px] shrink-0 flex-col items-center gap-1.5 rounded-km-photo py-1 outline-none focus-visible:outline-2 focus-visible:outline-km-ink"
          >
            <span className={`flex size-16 items-center justify-center rounded-full transition-colors ${on ? "bg-km-yellow" : "group-hover:bg-km-fill"}`}>
              <Image src={`/categories/${s.icon}.svg`} alt="" width={48} height={48} className="size-12" unoptimized />
            </span>
            <span className="w-full truncate px-1 text-center text-[14px] font-medium text-km-ink">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}
