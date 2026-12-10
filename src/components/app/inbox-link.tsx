"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useMarket } from "../market/market-store";

// The Messages button in the top bar, with a count of unread messages.
export function InboxLink() {
  const { unread } = useMarket();
  const v1 = usePathname().startsWith("/design/v1"); // the /design/v1 preview has its own inbox (2026-10-30)
  return (
    <Link
      href={v1 ? "/design/v1/messages" : "/messages"}
      aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
      className="relative flex size-10 items-center justify-center rounded-full text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum md:size-11"
    >
      <MessageCircle className="size-5" aria-hidden="true" />
      {unread ? (
        <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-plum px-1 text-[11px] font-semibold tabular-nums text-white ring-2 ring-white">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}
