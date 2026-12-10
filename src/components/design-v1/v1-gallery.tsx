"use client";

import { Eye } from "lucide-react";
import { useState } from "react";

import type { Category } from "@/lib/market/listings";
import { SellerPhoto } from "../seller/seller-photo";
import { coverOf } from "../seller/seller-data";

// Design v1 photos (Depop style): a big square photo with a column of square thumbnails on its left on desktop,
// and a row of thumbnails under it on phones. A small view count sits on the photo's top-right corner.
export function V1Gallery({ photos, title, category, views = 0 }: { photos: string[]; title: string; category: Category; views?: number }) {
  const [at, setAt] = useState(0);
  const current = photos[Math.min(at, photos.length - 1)];
  const many = photos.length > 1;
  return (
    <div className={`flex flex-col-reverse gap-3 ${many ? "lg:flex-row" : ""}`}>
      {many ? (
        <div className="grid grid-cols-5 gap-2 lg:flex lg:w-[76px] lg:shrink-0 lg:flex-col">
          {photos.map((p, i) => (
            <button
              key={`${i}-${p.slice(0, 40)}`}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`relative aspect-square overflow-hidden rounded-lg bg-[#f3f3f3] outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                i === at ? "ring-2 ring-[#111111]" : "opacity-80 hover:opacity-100"
              }`}
            >
              <SellerPhoto {...coverOf({ photos: [p] })} title={`${title}, photo ${i + 1}`} category={category} sizes="80px" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-2xl bg-[#f3f3f3]">
        <SellerPhoto key={current ?? "none"} {...coverOf({ photos: current ? [current] : [] })} title={title} category={category} sizes="(min-width: 1024px) 620px, 100vw" priority />
        {views > 0 ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[13px] font-semibold text-[#111111] backdrop-blur-sm">
            <Eye className="size-3.5" aria-hidden="true" />
            {views}
            <span className="sr-only"> view{views === 1 ? "" : "s"}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
