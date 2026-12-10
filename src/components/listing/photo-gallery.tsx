"use client";

import { useState } from "react";

import type { Category } from "@/lib/market/listings";
import { SellerPhoto } from "../seller/seller-photo";
import { coverOf } from "../seller/seller-data";

// The listing's photos: a big 4:3 one, and a row of thumbnails to switch between them when there's more than one.
export function PhotoGallery({ photos, title, category }: { photos: string[]; title: string; category: Category }) {
  const [at, setAt] = useState(0);
  const current = photos[Math.min(at, photos.length - 1)];
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#efece8] ring-1 ring-black/[0.06]">
        <SellerPhoto key={current ?? "none"} {...coverOf({ photos: current ? [current] : [] })} title={title} category={category} sizes="(min-width: 1024px) 640px, 100vw" priority />
      </div>
      {photos.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
          {photos.map((p, i) => (
            <button
              key={`${i}-${p.slice(0, 40)}`}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-[#efece8] outline-none focus-visible:ring-2 focus-visible:ring-plum ${
                i === at ? "ring-2 ring-ink" : "ring-1 ring-black/[0.09] hover:ring-black/30"
              }`}
            >
              <SellerPhoto {...coverOf({ photos: [p] })} title={`${title}, photo ${i + 1}`} category={category} sizes="160px" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
