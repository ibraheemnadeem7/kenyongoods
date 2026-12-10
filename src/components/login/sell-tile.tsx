"use client";

import { Check, Handshake } from "lucide-react";
import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";

// Handshake photo by Austin Kehmeier on Unsplash (Unsplash License): unsplash.com/photos/lyiKExA4zQA
const PHOTO = "photo-1578357078586-491adf1aa5ba";
const loader = ({ src, width, quality }: ImageLoaderProps) =>
  `https://images.unsplash.com/${src}?w=${width}&q=${quality ?? 75}&fit=crop&ar=4:5&auto=format`;

// "Sell": the word, then one big photo of a hand-off, tagged "Sold" (mirrors the Buy tile's price tag).
export function SellTile() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex flex-col rounded-3xl bg-white p-4 ring-1 ring-black/[0.09] sm:p-6">
      <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em] text-ink sm:text-[56px]">Sell</h2>
      <div className="relative mt-4 aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-[#f4eeff] sm:mt-6">
        {failed ? (
          <div role="img" aria-label="Two people shaking hands" className="absolute inset-0 flex items-center justify-center">
            <Handshake className="size-12 text-[#8b5cf6]" strokeWidth={1.5} aria-hidden="true" />
          </div>
        ) : (
          <Image
            loader={loader}
            src={PHOTO}
            alt="Two people shaking hands"
            fill
            sizes="(min-width: 1024px) 260px, 45vw"
            onError={() => setFailed(true)}
            className="object-cover"
          />
        )}
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[16px] font-semibold text-ink shadow-sm sm:text-[20px]">
          <Check className="size-4 text-plum sm:size-5" strokeWidth={3} aria-hidden="true" />
          Sold
        </span>
      </div>
    </div>
  );
}
