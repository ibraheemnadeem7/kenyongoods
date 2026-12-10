"use client";

import { Eye } from "lucide-react";
import { useState } from "react";

import type { Category } from "@/lib/market/listings";
import { coverOf } from "../seller/seller-data";
import { V2Photo } from "./v2-photo";
import { v2Focus } from "./v2-ui";

// Design v2 photos: one big 4:5 photo (rounded 12px) with the view count on its top-right corner, and a row of 4:5
// thumbnails under it when there is more than one photo. The picked thumbnail gets an ink ring.
export function V2Gallery({ photos, title, category, views = 0 }: { photos: string[]; title: string; category: Category; views?: number }) {
  const [at, setAt] = useState(0);
  const current = photos[Math.min(at, photos.length - 1)];
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-(--gg-sunken)">
        <V2Photo key={current ?? "none"} {...coverOf({ photos: current ? [current] : [] })} title={title} category={category} sizes="(min-width: 768px) 600px, 100vw" priority />
        {views > 0 ? (
          <span className="absolute right-3.5 top-3.5 inline-flex h-[30px] items-center gap-1.5 rounded-full bg-white/90 px-[11px] text-[13px] font-semibold text-(--gg-ink) backdrop-blur-sm">
            <Eye className="size-[15px]" strokeWidth={1.75} aria-hidden="true" />
            {views}
            <span className="sr-only"> view{views === 1 ? "" : "s"}</span>
          </span>
        ) : null}
      </div>
      {photos.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {photos.map((p, i) => (
            <button
              key={`${i}-${p.slice(0, 40)}`}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`relative aspect-[4/5] w-[72px] overflow-hidden rounded-[6px] bg-(--gg-sunken) ${v2Focus} ${
                i === at ? "shadow-[0_0_0_2px_var(--gg-paper),0_0_0_4px_var(--gg-ink)]" : "opacity-75 hover:opacity-100"
              }`}
            >
              <V2Photo {...coverOf({ photos: [p] })} title={`${title}, photo ${i + 1}`} category={category} sizes="80px" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
