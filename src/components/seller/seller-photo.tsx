"use client";

import { BookOpen, Package } from "lucide-react";
import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";

import type { Category } from "@/lib/market/listings";

const loader43 = ({ src, width, quality }: ImageLoaderProps) =>
  `https://images.unsplash.com/${src}?w=${width}&q=${quality ?? 75}&fit=crop&ar=4:3&auto=format`;

// Fills its (relative) parent. A local preview (photoUrl), else a sample Unsplash photo, else an icon tile.
export function SellerPhoto({
  photo,
  photoUrl,
  title,
  category,
  sizes = "160px",
  zoom = false,
  priority = false,
}: {
  photo: string | null;
  photoUrl?: string;
  title: string;
  category: Category;
  sizes?: string;
  zoom?: boolean; // grow a little when the surrounding card (.group) is hovered
  priority?: boolean; // above the fold: load right away (Next 16 deprecates <Image priority>, so this uses loading="eager")
}) {
  const [failed, setFailed] = useState(false);
  const alt = `${title} ${category === "books" ? "cover" : "photo"}`;
  const fx = zoom ? "transition-transform duration-500 ease-out group-hover:scale-[1.04]" : "";

  if (photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- a local blob: preview, which next/image can't optimize
    return <img src={photoUrl} alt={alt} loading={priority ? "eager" : "lazy"} className={`absolute inset-0 size-full object-cover ${fx}`} />;
  }
  if (!photo || failed) {
    const Icon = category === "books" ? BookOpen : Package;
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center bg-[#efece8]">
        <Icon className="size-1/3 max-h-10 max-w-10 text-[#8a8494]" strokeWidth={1.5} aria-hidden="true" />
      </div>
    );
  }
  return <Image loader={loader43} src={photo} alt={alt} fill sizes={sizes} loading={priority ? "eager" : undefined} fetchPriority={priority ? "high" : undefined} onError={() => setFailed(true)} className={`object-cover ${fx}`} />;
}
