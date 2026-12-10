"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { useMarket } from "../market/market-store";
import type { InboxTab } from "./inbox-tab";
import { ThreadList } from "./thread-list";
import { ThreadView } from "./thread-view";

// /messages and /messages/[id]. Wide screens: the conversation list on the left, the open conversation on the
// right. Phones: the list on /messages, one conversation per page on /messages/[id] (with a back arrow).
// Buyers and sellers use the same inbox; Buying and Selling split it by which side of the listing you're on.
// Inside the seller console (/sell/messages) it opens with `base` "/sell/messages" and `locked` on the Selling side.
export function Inbox({ threadId, tab, base = "/messages", locked = false }: { threadId: string | null; tab: InboxTab; base?: string; locked?: boolean }) {
  const { now, threads, listings } = useMarket();

  if (now === null) {
    return <div className="mt-6 h-[70vh] animate-pulse rounded-2xl bg-[#f7f6f4]" aria-hidden="true" />;
  }

  const thread = threadId ? threads.find((t) => t.id === threadId) : undefined;
  const listing = thread ? listings.find((l) => l.id === thread.listingId) : undefined;

  return (
    <div className={locked ? "" : "pt-6 sm:pt-8"}>
      <h1 className={`text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px] ${threadId ? "hidden lg:block" : ""}`}>Messages</h1>

      <div
        className={`mt-4 grid h-[calc(100dvh-210px)] min-h-[480px] grid-cols-1 overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.09] ${
          locked ? "lg:grid-cols-[300px_1fr]" : "lg:grid-cols-[360px_1fr]"
        }`}
      >
        <div className={`min-h-0 min-w-0 border-black/[0.06] lg:flex lg:flex-col lg:border-r ${threadId ? "hidden" : "flex flex-col"}`}>
          <ThreadList threads={threads} listings={listings} tab={tab} activeId={threadId} now={now} base={base} locked={locked} />
        </div>

        <div className={`min-h-0 min-w-0 ${threadId ? "flex flex-col" : "hidden lg:flex lg:flex-col"}`}>
          {thread ? (
            <ThreadView key={thread.id} thread={thread} listing={listing} tab={tab} now={now} base={base} locked={locked} />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-[#f3f1ee]">
                <MessageCircle className="size-6 text-[#3f3a4b]" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[16px] font-medium text-ink">{threadId ? "We couldn't find that conversation." : "Pick a conversation"}</p>
              <p className="mt-1 max-w-[320px] text-[14px] text-[#5c566b]">
                {threadId ? (
                  <Link href={base} className="font-semibold text-plum underline-offset-4 hover:underline">
                    Back to all messages
                  </Link>
                ) : (
                  locked ? "Buyers who message you about your listings show up here." : "Message sellers from any listing. Buyers who message you about your listings show up under Selling."
                )}
              </p>
            </div>
          )}
        </div>
      </div>
      <p className="mt-3 text-[12px] text-[#5c566b]">Sample conversations for now, saved in this browser. Sample sellers answer your first message automatically.</p>
    </div>
  );
}
