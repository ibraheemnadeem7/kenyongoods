"use client";

import { BookOpen, Package } from "lucide-react";
import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";

import type { Category } from "@/lib/market/listings";

// Sample Unsplash photos cropped 4:5 (portrait), the v2 photo shape. SellerPhoto crops 4:3, so v2 has its own.
const loader45 = ({ src, width, quality }: ImageLoaderProps) =>
  `https://images.unsplash.com/${src}?w=${width}&q=${quality ?? 75}&fit=crop&ar=4:5&auto=format`;

// Fills its (relative) parent. An uploaded photo (photoUrl), else a sample Unsplash photo, else an icon tile.
export function V2Photo({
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
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const alt = `${title} ${category === "books" ? "cover" : "photo"}`;
  const fx = zoom ? "transition-transform duration-300 ease-out group-hover:scale-[1.03]" : "";

  if (photoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- an uploaded photo URL or a local preview, which next/image can't optimize
    return <img src={photoUrl} alt={alt} loading={priority ? "eager" : "lazy"} className={`absolute inset-0 size-full object-cover ${fx}`} />;
  }
  if (!photo || failed) {
    const Icon = category === "books" ? BookOpen : Package;
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center bg-(--gg-sunken)">
        <Icon className="size-1/3 max-h-10 max-w-10 text-(--gg-control)" strokeWidth={1.5} aria-hidden="true" />
      </div>
    );
  }
  return (
    <Image
      loader={loader45}
      src={photo}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailed(true)}
      className={`object-cover ${fx}`}
    />
  );
}
