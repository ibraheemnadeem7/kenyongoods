import Image from "next/image";
import Link from "next/link";

import { v2Focus } from "./v2-ui";

// Design v2 logo: the same Gambier Goods two-line wordmark as v1 (public/gambier-goods-logo-2line.svg, ink #6D28D9 =
// --gg-brand), 40px tall in the header. Links to the v2 home page.
export function V2Logo() {
  return (
    <Link href="/design/v2" className={`flex shrink-0 items-center rounded-[6px] ${v2Focus}`}>
      <Image src="/gambier-goods-logo-2line.svg" alt="Gambier Goods" width={7682} height={3580} priority unoptimized className="h-9 w-auto md:h-10" />
    </Link>
  );
}
