"use client";

import { BookOpen, Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import type { ImageLoaderProps } from "next/image";

import type { Listing } from "@/lib/market/listings";

// Unsplash's CDN crops to 4:3 at the width each card needs.
const loader43 = ({ src, width, quality }: ImageLoaderProps) =>
  `https://images.unsplash.com/${src}?w=${width}&q=${quality ?? 75}&fit=crop&ar=4:3&auto=format`;

// v7: 4:3 crop. Listing photo with a fallback. If there's no photo, or it fails to load (CDN down, blocked network,
// deleted file), a neutral tile with an icon shows instead of the browser's broken-image icon.
export function V7ListingImage({ item, priority = false }: { item: Listing; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  const isBook = item.category === "books";
  const alt = `${item.title} ${isBook ? "cover" : "photo"}`;

  if (!item.photo || failed) {
    const Icon = isBook ? BookOpen : Package;
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center bg-[#efece8]">
        <Icon className="size-10 text-[#8a8494]" strokeWidth={1.5} aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      loader={loader43}
      src={item.photo}
      alt={alt}
      fill
      sizes="(min-width: 1200px) 285px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
      priority={priority}
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
  );
}
