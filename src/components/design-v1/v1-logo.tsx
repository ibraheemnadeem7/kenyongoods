import Image from "next/image";
import Link from "next/link";

// Design v1 logo (2026-10-30): "Gambier Goods" on two lines ("Gambier" over a centered "Goods"), Inter Tight
// SemiBold in the site purple (#6D28D9, same as the Search button), drawn as outlines
// (public/gambier-goods-logo-2line.svg, about 2.15 : 1, cropped to the letters). Sized to the 48px search bar so the
// header row lines up. Links to the v1 home page. A lowercase Depop-style version was tried and dropped
// (public/gambier-goods-logo-v2.svg).
export function V1Logo() {
  return (
    <Link href="/design/v1" className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-4">
      <Image src="/gambier-goods-logo-2line.svg" alt="Gambier Goods" width={7682} height={3580} priority unoptimized className="h-10 w-auto md:h-12" />
    </Link>
  );
}
