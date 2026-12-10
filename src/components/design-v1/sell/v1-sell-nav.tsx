"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMarket } from "../../market/market-store";
import { unreadIn } from "../../market/thread-types";
import { ME } from "../../seller/seller-data";

const base = "/design/v1/sell";

// Picked: solid color, white text. Not picked: a soft tint with colored text. Badges flip the other way.
const colors = {
  purple: { on: "bg-[#6D28D9] text-white", off: "bg-[#f1eafd] text-[#6D28D9] hover:bg-[#e6dafb]", badgeOn: "bg-white text-[#6D28D9]", badgeOff: "bg-[#6D28D9] text-white" },
  orange: { on: "bg-[#c2570f] text-white", off: "bg-[#fdeee2] text-[#b4500f] hover:bg-[#fbe1cc]", badgeOn: "bg-white text-[#c2570f]", badgeOff: "bg-[#c2570f] text-white" },
  green: { on: "bg-[#1b6b43] text-white", off: "bg-[#e6f4ec] text-[#1b6b43] hover:bg-[#d5ecdf]", badgeOn: "bg-white text-[#1b6b43]", badgeOff: "bg-[#1b6b43] text-white" },
};

// Design v1 seller navigation (2026-10-30): the same big round section buttons as the buying page (Listings,
// Messages, Dashboard, in the site purple) on the left, and New listing on the right as the same round button in near-black (like the header's selected Buy | Sell). Replaces the
// seller sidebar. New listing still opens the current form (/sell/new) until that flow gets a v1 design.
export function V1SellNav() {
  const path = usePathname();
  const { now, listings, threads } = useMarket();
  const ready = now !== null;
  const mine = listings.filter((l) => l.sellerId === ME).length;
  const unread = threads.filter((t) => t.role === "selling").reduce((n, t) => n + unreadIn(t), 0);

  // Each section has its own color, the same three as the buying page's buttons: purple, orange, green.
  const items = [
    { href: base, label: "Listings", on: !path.startsWith(`${base}/messages`) && !path.startsWith(`${base}/dashboard`), meta: ready ? String(mine) : "", dot: false, c: colors.purple },
    { href: `${base}/messages`, label: "Messages", on: path.startsWith(`${base}/messages`), meta: ready && unread ? String(unread) : "", dot: true, c: colors.orange },
    { href: `${base}/dashboard`, label: "Dashboard", on: path.startsWith(`${base}/dashboard`), meta: "", dot: false, c: colors.green },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
      <nav aria-label="Selling" className="flex flex-wrap items-center gap-2 sm:gap-3">
        {items.map(({ href, label, on, meta, dot, c }) => (
          <Link
            key={label}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex h-10 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 sm:h-[52px] sm:gap-2 sm:px-7 sm:text-[18px] ${
              on ? c.on : c.off
            }`}
          >
            {label}
            {meta ? (
              dot ? (
                <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold tabular-nums ${on ? c.badgeOn : c.badgeOff}`}>
                  {meta}
                  <span className="sr-only"> unread</span>
                </span>
              ) : (
                <span className={`text-[14px] font-medium tabular-nums opacity-70 sm:text-[15px]`}>{meta}</span>
              )
            ) : null}
          </Link>
        ))}
      </nav>
      <Link
        href="/sell/new"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#16121f] px-5 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-[#2e2838] focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 sm:ml-auto sm:h-[52px] sm:w-auto sm:px-7 sm:text-[18px]"
      >
        <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
        New listing
      </Link>
    </div>
  );
}
