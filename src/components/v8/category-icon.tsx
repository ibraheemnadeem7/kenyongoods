import Image from "next/image";

import type { Category } from "@/lib/market/listings";

// A category's flat emoji icon (public/categories, Fluent Emoji Flat, MIT) in a soft circle.
export function CategoryIcon({ category, size = 40, tone = "bg-km-fill" }: { category: Category; size?: number; tone?: string }) {
  const inner = Math.round(size * 0.6);
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full ${tone}`} style={{ width: size, height: size }}>
      <Image src={`/categories/${category}.svg`} alt="" width={inner} height={inner} unoptimized />
    </span>
  );
}
