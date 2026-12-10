"use client";

import { MessageSquare } from "lucide-react";
import Link from "next/link";

import { useMarket } from "@/components/market/market-store";
import type { InboxTab } from "@/components/messages/inbox-tab";

import { useV10Base } from "./use-v10-base";
import { V10ThreadList } from "./v10-thread-list";
import { V10ThreadView } from "./v10-thread-view";
import { v } from "./v10-ui";

// /v2/messages and /v2/messages/[id] in the v10 look: one bordered card with the conversations on the left and the
// open one on the right; on phones the list and the conversation are separate pages. The Selling tab is also where
// /sell/messages lands.
export function V10Inbox({ threadId, tab }: { threadId: string | null; tab: InboxTab }) {
  const base = useV10Base();
  const { now, threads, listings, live } = useMarket();
  const thread = threadId ? threads.find((t) => t.id === threadId) : undefined;
  const listing = thread ? listings.find((l) => l.id === thread.listingId) : undefined;
  // No visible title (2026-12-09): the box fills the screen under the top bar (taller on /v3).
  const height = base === "" ? "h-[calc(100dvh-270px)] min-h-[480px]" : "h-[calc(100dvh-150px)] min-h-[480px]";

  return (
    <div>
      <h1 className="sr-only">Messages</h1>
      {now === null ? (
        <div aria-hidden="true" className={`${height} animate-pulse rounded-xl bg-zinc-100`} />
      ) : (
        <div className={`${v.card} grid ${height} grid-cols-1 overflow-hidden lg:grid-cols-[340px_1fr]`}>
          <div className={`min-h-0 lg:border-r lg:border-zinc-200 ${threadId ? "hidden lg:block" : ""}`}>
            <V10ThreadList threads={threads} listings={listings} tab={tab} activeId={threadId} now={now} />
          </div>
          <div className={`min-h-0 ${threadId ? "" : "hidden lg:block"}`}>
            {thread ? (
              <V10ThreadView key={thread.id} thread={thread} listing={listing} tab={tab} now={now} />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <span className="flex size-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50">
                  <MessageSquare className="size-5 text-zinc-500" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium">{threadId ? "We couldn't find that conversation." : "Pick a conversation"}</p>
                <p className="mt-1 max-w-sm text-sm text-zinc-500">
                  {threadId ? (
                    <Link href={`${base}/messages`} className={`rounded-sm underline underline-offset-4 ${v.focus}`}>
                      Back to all messages
                    </Link>
                  ) : (
                    "Message sellers from any listing. Buyers who message you about your listings show up under Selling."
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      {live ? null : (
        <p className="mt-3 text-xs text-zinc-500">
          Sample conversations for now, saved in this browser. Sample sellers answer your first message automatically.
        </p>
      )}
    </div>
  );
}
