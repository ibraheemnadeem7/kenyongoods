"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { useMarket } from "@/components/market/market-store";
import { currentPrice, type MarketListing } from "@/components/seller/seller-data";

import { useV10Base } from "./use-v10-base";

// use-v9-message.ts for /v2: opens your conversation with a listing's seller under /v2/messages, with a
// ready-to-send first message in the box. Nothing is sent until you press Enter. Signed out: sign in first.
export function useV10Message() {
  const base = useV10Base();
  const { now, threads, openThread, signedIn } = useMarket();
  const router = useRouter();

  return useCallback(
    async (item: MarketListing): Promise<string | null> => {
      if (!signedIn) {
        router.push(`/login?next=${encodeURIComponent(`${base}/listings/${item.id}`)}`);
        return null;
      }
      const first = item.sellerName.split(" ")[0];
      const price = currentPrice(item, now ?? Date.now());
      const draft =
        item.status === "sold"
          ? `Hi ${first}! When works for pickup?`
          : item.status === "free"
            ? `Hi ${first}! I'd love to claim your ${item.title}. When can I pick it up?`
            : item.format === "auction"
              ? `Hi ${first}! Quick question about your ${item.title}: `
              : `Hi ${first}! I'd like to buy your ${item.title} for $${price}. When works for pickup?`;
      const existing = threads.find((t) => t.listingId === item.id && t.role === "buying");
      const t = await openThread(item.id);
      if (!t) return "That conversation couldn't be opened. Try again.";
      router.push(existing?.messages.length ? `${base}/messages/${t}` : `${base}/messages/${t}?draft=${encodeURIComponent(draft)}`);
      return null;
    },
    [now, threads, openThread, signedIn, router, base],
  );
}
