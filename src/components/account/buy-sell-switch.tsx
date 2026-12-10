"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Same account, two modes. "Buy" goes to the listings; "Sell" is this area.
// On the /design/v1 preview pages the two links stay inside the preview (2026-10-30).
export function BuySellSwitch({ active }: { active: "buy" | "sell" | null }) {
  const v1 = usePathname().startsWith("/design/v1");
  const item = (on: boolean) =>
    `flex h-9 items-center rounded-full px-3.5 text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum md:h-10 md:px-5 ${
      on ? "bg-ink text-white" : "text-[#3f3a4b] hover:text-ink"
    }`;
  return (
    <nav aria-label="Buy or sell" className="flex rounded-full bg-[#f3f1ee] p-1">
      <Link href={v1 ? "/design/v1" : "/"} aria-current={active === "buy" ? "page" : undefined} className={item(active === "buy")}>
        Buy
      </Link>
      <Link href={v1 ? "/design/v1/sell" : "/sell"} aria-current={active === "sell" ? "page" : undefined} className={item(active === "sell")}>
        Sell
      </Link>
    </nav>
  );
}
