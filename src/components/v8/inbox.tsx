"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { useMarket } from "@/components/market/market-store";
import type { InboxTab } from "@/components/messages/inbox-tab";

import { ThreadList } from "./thread-list";
import { ThreadView } from "./thread-view";
import { ui } from "./ui";

// /messages, /messages/[id] and, locked to Selling, /sell/messages (docs/feature-inventory.md 4.8). Two panes in one
// bordered box on wide screens; on phones the list and the conversation are separate pages.
export function Inbox({ threadId, tab, base = "/messages", locked = false }: { threadId: string | null; tab: InboxTab; base?: string; locked?: boolean }) {
  const { now, threads, listings, live } = useMarket();
  const thread = threadId ? threads.find((t) => t.id === threadId) : undefined;
  const listing = thread ? listings.find((l) => l.id === thread.listingId) : undefined;

  return (
    <div className={locked ? "" : "pt-6 sm:pt-8"}>
      <h1 className="sr-only">Messages</h1>
      {now === null ? (
        <div aria-hidden="true" className="h-[calc(100dvh-190px)] min-h-[480px] rounded-km-panel bg-km-skeleton" />
      ) : (
        <div className={`grid h-[calc(100dvh-190px)] min-h-[480px] grid-cols-1 overflow-hidden ${ui.box} ${locked ? "lg:grid-cols-[320px_1fr]" : "lg:grid-cols-[360px_1fr]"}`}>
          <div className={`min-h-0 lg:border-r lg:border-km-line ${threadId ? "hidden lg:block" : ""}`}>
            <ThreadList threads={threads} listings={listings} tab={tab} activeId={threadId} now={now} base={base} locked={locked} />
          </div>
          <div className={`min-h-0 ${threadId ? "" : "hidden lg:block"}`}>
            {thread ? (
              <ThreadView key={thread.id} thread={thread} listing={listing} tab={tab} now={now} base={base} locked={locked} />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <MessageCircle className="size-12 text-km-text-3" strokeWidth={1.5} aria-hidden="true" />
                <p className="mt-4 font-km-display text-[20px] font-bold">{threadId ? "We couldn't find that conversation." : "Pick a conversation"}</p>
                <p className="mt-1 max-w-sm text-[16px] text-km-text-3">
                  {threadId ? (
                    <Link href={base} className={ui.textLink}>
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
      )}
      {live ? null : <p className={`mt-3 ${ui.meta}`}>Sample conversations for now, saved in this browser. Sample sellers answer your first message automatically.</p>}
    </div>
  );
}
