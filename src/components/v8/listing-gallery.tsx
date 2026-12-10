"use client";

import { useState } from "react";

import type { Category } from "@/lib/market/listings";
import { coverOf } from "@/components/seller/seller-data";

import { ListingPhoto } from "./listing-photo";

// A listing's photos (docs/theme-spec-v8.md 5.13): one big photo, and dots under it when there's more than one
// (the current dot green). Tapping the photo shows the next one.
export function ListingGallery({ photos, title, category }: { photos: string[]; title: string; category: Category }) {
  const [at, setAt] = useState(0);
  const current = photos[Math.min(at, photos.length - 1)];
  return (
    <div>
      <div
        className={`relative aspect-[4/3] overflow-hidden rounded-km-photo bg-km-fill ${photos.length > 1 ? "cursor-pointer" : ""}`}
        onClick={photos.length > 1 ? () => setAt((at + 1) % photos.length) : undefined}
      >
        <ListingPhoto key={current ?? "none"} {...coverOf({ photos: current ? [current] : [] })} title={title} category={category} sizes="(min-width: 768px) 520px, 100vw" priority />
      </div>
      {photos.length > 1 ? (
        <div className="mt-3 flex justify-center">
          {photos.map((p, i) => (
            <button
              key={`${i}-${p.slice(0, 40)}`}
              type="button"
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className="flex size-6 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-km-ink"
            >
              <span className={`size-2 rounded-full transition-colors ${i === at ? "bg-km-green" : "bg-km-fill-strong"}`} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
