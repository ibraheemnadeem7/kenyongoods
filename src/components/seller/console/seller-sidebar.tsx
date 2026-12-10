"use client";

import { BarChart3, DollarSign, List, MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMarket } from "../../market/market-store";
import { unreadIn } from "../../market/thread-types";
import { ME } from "../seller-data";

// The seller console's left side: New listing, then Listings, Messages (from buyers) and Dashboard, and what
// you've earned. On phones it's a row across the top that scrolls sideways.
export function SellerSidebar() {
  const path = usePathname();
  const { now, listings, threads } = useMarket();
  const mine = listings.filter((l) => l.sellerId === ME);
  const ready = now !== null;
  const unread = threads.filter((t) => t.role === "selling").reduce((n, t) => n + unreadIn(t), 0);
  const earned = mine.reduce((n, l) => n + (l.soldFor ?? 0), 0);

  const items = [
    { href: "/sell", label: "Listings", Icon: List, on: path === "/sell" || (!path.startsWith("/sell/messages") && !path.startsWith("/sell/dashboard")), meta: ready ? String(mine.length) : "" },
    { href: "/sell/messages", label: "Messages", Icon: MessageCircle, on: path.startsWith("/sell/messages"), meta: ready && unread ? String(unread) : "", badge: true },
    { href: "/sell/dashboard", label: "Dashboard", Icon: BarChart3, on: path.startsWith("/sell/dashboard"), meta: "" },
  ];

  return (
    <aside className="lg:w-[200px] lg:shrink-0">
      <div className="flex flex-col gap-4 lg:rounded-2xl lg:bg-[#fbfaf9] lg:p-3 lg:ring-1 lg:ring-black/[0.06]">
        <Link
          href="/sell/new"
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-plum px-5 text-[15px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 sm:self-start lg:self-auto"
        >
          <Plus className="size-4" strokeWidth={2.5} aria-hidden="true" />
          New listing
        </Link>

        <nav aria-label="Seller" className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {items.map(({ href, label, Icon, on, meta, badge }) => (
            <Link
              key={label}
              href={href}
              aria-current={on ? "page" : undefined}
              className={`flex h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum ${
                on ? "bg-[#ede5ff] font-semibold text-[#3b1a7a]" : "text-ink hover:bg-[#f3f1ee]"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {meta ? (
                badge ? (
                  <span className="rounded-full bg-plum px-2 py-0.5 text-[12px] font-semibold tabular-nums text-white">
                    {meta}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : (
                  <span className={`text-[13px] tabular-nums ${on ? "text-[#5b21b6]" : "text-[#5c566b]"}`}>{meta}</span>
                )
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 border-t border-black/[0.07] px-3 pt-4 lg:flex">
          <DollarSign className="size-4 text-[#5c566b]" aria-hidden="true" />
          <span className="flex-1 text-[15px] text-ink">Earned</span>
          <span className="text-[15px] font-semibold tabular-nums text-ink">{ready ? `$${earned}` : ""}</span>
        </div>
      </div>
    </aside>
  );
}
