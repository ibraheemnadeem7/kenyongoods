"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";

import type { Category } from "@/lib/market/listings";

const square = ({ src, width, quality }: ImageLoaderProps) =>
  `https://images.unsplash.com/${src}?w=${width}&q=${quality ?? 75}&fit=crop&ar=1:1&auto=format`;

// Fills its (relative) parent. An uploaded photo (data URL), a sample Unsplash photo, or, when there's none or it
// fails, the category illustration on gray (docs/theme-spec-v8.md 5.7).
export function ListingPhoto({
  photo,
  photoUrl,
  title,
  category,
  sizes,
  priority = false,
}: {
  photo: string | null;
  photoUrl?: string;
  title: string;
  category: Category;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const alt = `${title} ${category === "books" ? "cover" : "photo"}`;

  if (photoUrl && !failed) {
    // eslint-disable-next-line @next/next/no-img-element -- an uploaded data URL, which next/image can't optimize
    return <img src={photoUrl} alt={alt} loading={priority ? "eager" : "lazy"} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" />;
  }
  if (!photo || failed) {
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center bg-km-fill">
        <Image src={`/categories/${category}.svg`} alt="" width={64} height={64} className="size-1/3 max-w-16" unoptimized />
      </div>
    );
  }
  return (
    <Image
      loader={square}
      src={photo}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailed(true)}
      className="object-cover"
    />
  );
}
