"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { useMarket } from "../../market/market-store";
import type { InboxTab } from "../../messages/inbox-tab";
import { v1Font } from "../v1-ui";
import { V1ThreadList } from "./v1-thread-list";
import { V1ThreadView } from "./v1-thread-view";

// Design v1 inbox (2026-10-30), for /design/v1/messages and, locked to Selling, /design/v1/sell/messages. Same layout
// and behavior as Inbox: the list on the left and the open conversation on the right on wide screens; one or the
// other on phones. Restyled: a big bold title, a thin-bordered box with 16px corners, purple pills and bubbles.
export function V1Inbox({ threadId, tab, base = "/design/v1/messages", locked = false }: { threadId: string | null; tab: InboxTab; base?: string; locked?: boolean }) {
  const { now, threads, listings } = useMarket();

  if (now === null) {
    return <div className={`mt-6 h-[70vh] animate-pulse rounded-2xl bg-[#f3f3f3] ${v1Font}`} aria-hidden="true" />;
  }

  const thread = threadId ? threads.find((t) => t.id === threadId) : undefined;
  const listing = thread ? listings.find((l) => l.id === thread.listingId) : undefined;

  return (
    <div className={`text-[#111111] ${v1Font} ${locked ? "" : "pt-6 sm:pt-8"}`}>
      {locked ? null : <h1 className={`text-[30px] font-bold tracking-[-0.02em] sm:text-[36px] ${threadId ? "hidden lg:block" : ""}`}>Messages</h1>}

      <div
        className={`grid h-[calc(100dvh-230px)] min-h-[480px] grid-cols-1 overflow-hidden rounded-2xl border border-[#e6e6e6] bg-white ${locked ? "" : "mt-5"} ${
          locked ? "lg:grid-cols-[320px_1fr]" : "lg:grid-cols-[360px_1fr]"
        }`}
      >
        <div className={`min-h-0 min-w-0 border-[#e6e6e6] lg:flex lg:flex-col lg:border-r ${threadId ? "hidden" : "flex flex-col"}`}>
          <V1ThreadList threads={threads} listings={listings} tab={tab} activeId={threadId} now={now} base={base} locked={locked} />
        </div>

        <div className={`min-h-0 min-w-0 ${threadId ? "flex flex-col" : "hidden lg:flex lg:flex-col"}`}>
          {thread ? (
            <V1ThreadView key={thread.id} thread={thread} listing={listing} tab={tab} now={now} base={base} locked={locked} />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-[#f1eafd]">
                <MessageCircle className="size-6 text-[#6D28D9]" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[17px] font-bold">{threadId ? "We couldn't find that conversation." : "Pick a conversation"}</p>
              <p className="mt-1 max-w-[320px] text-[14px] text-[#707070]">
                {threadId ? (
                  <Link href={base} className="font-semibold text-[#111111] underline underline-offset-4 hover:opacity-70">
                    Back to all messages
                  </Link>
                ) : locked ? (
                  "Buyers who message you about your listings show up here."
                ) : (
                  "Message sellers from any listing. Buyers who message you about your listings show up under Selling."
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
