import Link from "next/link";

// Buy | Sell as a segmented toggle (docs/theme-spec-v8.md 5.6, header size). Same account, two sides.
export function BuySellToggle({ active, buyHref = "/" }: { active: "buy" | "sell" | null; buyHref?: string }) {
  const item = (on: boolean) =>
    `flex h-9 items-center rounded-full px-4 text-[16px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:h-7 ${
      on ? "bg-white text-km-ink shadow-km-thumb" : "text-km-ink hover:bg-km-fill-strong"
    }`;
  return (
    <nav aria-label="Buy or sell" className="flex shrink-0 rounded-full bg-km-fill p-1">
      <Link href={buyHref} aria-current={active === "buy" ? "page" : undefined} className={item(active === "buy")}>
        Buy
      </Link>
      <Link href="/sell" aria-current={active === "sell" ? "page" : undefined} className={item(active === "sell")}>
        Sell
      </Link>
    </nav>
  );
}
