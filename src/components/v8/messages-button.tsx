"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { useMarket } from "@/components/market/market-store";

// Messages in the header, with the unread count as a green circle (docs/theme-spec-v8.md 5.1).
export function MessagesButton() {
  const { unread } = useMarket();
  return (
    <Link
      href="/messages"
      aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
      className="relative flex size-11 shrink-0 items-center justify-center rounded-full text-km-ink outline-none transition-colors hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink sm:size-10"
    >
      <MessageCircle className="size-6" strokeWidth={2} aria-hidden="true" />
      {unread ? (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-km-green px-1 text-[12px] font-bold tabular-nums text-white ring-2 ring-white"
        >
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}
