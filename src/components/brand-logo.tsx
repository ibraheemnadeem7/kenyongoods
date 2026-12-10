import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

// The Kenyon Market wordmark (purple serif, orange price tag as the "o"). One file for every version.
// Image: public/kenyon-market-logo.png, 1559 x 270 (about 5.8 : 1). Set the size with a height class.
export function BrandLogo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-4">
      <Image
        src="/kenyon-market-logo.png"
        alt="Kenyon Market"
        width={1559}
        height={270}
        priority
        unoptimized
        className={cn("h-7 w-auto", className)}
      />
    </Link>
  );
}
