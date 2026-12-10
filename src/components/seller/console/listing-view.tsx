"use client";

import { ExternalLink, Pencil, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useMarket } from "../../market/market-store";
import { lastAt, unreadIn } from "../../market/thread-types";
import { RatePrompt } from "../../profile/rate-prompt";
import { curveName } from "../new/draft";
import { RemoveButton } from "../remove-button";
import { SellerPhoto } from "../seller-photo";
import { UNDO_WINDOW, coverOf, currentPrice, topBid, type SellerListing } from "../seller-data";
import { planOf } from "./plan-rows";
import { SoldToPicker } from "./sold-to-picker";

const ghost =
  "flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum";
const solid =
  "flex h-11 flex-[1.4] items-center justify-center whitespace-nowrap rounded-full bg-ink px-4 text-[14px] font-semibold text-white outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2";

// One of your listings (/sell/[id]): photo, price and what you can do with it (Edit, Mark as sold / Accept bid /
// Undo free, Remove) on the left; its plan as dated rows and the latest buyer message with a reply box on the right.
// `onRemoved` runs after Remove, so the page can go back to the list.
export function ListingView({ item, now, onRemoved }: { item: SellerListing; now: number; onRemoved: () => void }) {
  const { threads, send, markSold, giveAway, undoFree, remove } = useMarket();
  const [reply, setReply] = useState("");
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");
  const act = async (p: Promise<string | null>) => setError((await p) ?? "");
  // People who messaged you about this listing, newest first: the likely buyers.
  const askers = [
    ...new Map(
      threads
        .filter((t) => t.listingId === item.id && t.role === "selling" && t.messages.length)
        .sort((a, b) => lastAt(b) - lastAt(a))
        .map((t) => [t.otherId, { id: t.otherId, name: t.otherName }]),
    ).values(),
  ];

  const price = currentPrice(item, now);
  const top = item.format === "auction" ? topBid(item) : null;
  const undoLeft = item.status === "free" && item.changedAt ? item.changedAt + UNDO_WINDOW - now : 0;
  const thread = threads.filter((t) => t.listingId === item.id && t.role === "selling" && t.messages.length).sort((a, b) => lastAt(b) - lastAt(a))[0];
  const last = thread?.messages[thread.messages.length - 1];

  const sub =
    item.status === "sold"
      ? ""
      : item.status === "free"
        ? ""
        : item.format === "auction"
          ? top
            ? `top bid, ${item.bids.length} bid${item.bids.length === 1 ? "" : "s"}`
            : "starting bid, no bids yet"
          : item.curve === "fixed"
            ? "Firm"
            : `${curveName(item.curve)} from $${item.startPrice}`;

  return (
    <article aria-labelledby="panel-h" className="grid items-start gap-6 md:grid-cols-2 lg:gap-8">
      <div>
        <Link
          href={`/listings/${item.id}`}
          className="group relative block aspect-[4/3] overflow-hidden rounded-xl bg-[#efece8] outline-none focus-visible:ring-2 focus-visible:ring-plum"
          aria-label={`See ${item.title} as buyers do`}
        >
          <SellerPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="(min-width: 768px) 440px, 100vw" zoom priority />
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-semibold text-ink shadow-sm">
            <ExternalLink className="size-3" aria-hidden="true" />
            Buyer view
          </span>
        </Link>

        <h1 id="panel-h" className="mt-5 text-[26px] font-semibold leading-tight tracking-[-0.03em] text-ink">
          {item.title}
        </h1>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
          {item.status === "free" ? (
            <span className="text-[26px] font-semibold tracking-[-0.03em] text-plum">Free</span>
          ) : (
            <span className="text-[26px] font-semibold tabular-nums tracking-[-0.03em] text-ink">
              {item.status === "sold" ? (item.soldFor ? `Sold for $${item.soldFor}` : "Given away") : `$${price}`}
            </span>
          )}
          {sub ? <span className="text-[14px] text-[#5c566b]">{sub}</span> : null}
          {item.status === "sold" && item.soldTo ? (
            <span className="text-[14px] text-[#5c566b]">
              to{" "}
              <Link href={`/u/${item.soldTo}`} className="font-medium text-ink underline-offset-4 hover:underline">
                {item.soldToName ?? "the buyer"}
              </Link>
            </span>
          ) : null}
        </p>
        {picking ? (
          <div className="mt-5">
            <SoldToPicker
              people={askers}
              free={item.status === "free"}
              onCancel={() => setPicking(false)}
              onPick={(buyer) => {
                void act(item.status === "free" ? giveAway(item.id, buyer) : markSold(item.id, buyer));
                setPicking(false);
              }}
            />
          </div>
        ) : item.status !== "sold" ? (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link href={`/sell/${item.id}/edit`} aria-label={`Edit ${item.title}`} className={ghost}>
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit
            </Link>
            {item.status === "active" && item.format !== "auction" ? (
              <button type="button" onClick={() => setPicking(true)} className={solid}>
                Mark as sold
              </button>
            ) : null}
            {item.status === "free" ? (
              <button type="button" onClick={() => setPicking(true)} className={solid}>
                Mark given away
              </button>
            ) : null}
            {item.status === "active" && top ? (
              <button type="button" onClick={() => void act(markSold(item.id))} className={solid}>
                Accept ${top.amount} bid
              </button>
            ) : null}
            {undoLeft > 0 ? (
              <button type="button" onClick={() => void act(undoFree(item.id))} className={solid}>
                Undo free
              </button>
            ) : null}
            <RemoveButton
              title={item.title}
              onRemove={async () => {
                const err = await remove(item.id);
                if (err) setError(err);
                else onRemoved();
              }}
            />
          </div>
        ) : (
          <RatePrompt saleId={item.id} className="mt-5" />
        )}
        {error ? (
          <p role="alert" className="mt-3 text-[14px] text-[#9f1c1c]">
            {error}
          </p>
        ) : null}
      </div>
      <section aria-label="Plan and messages" className="rounded-2xl bg-white p-4 ring-1 ring-black/[0.09] sm:p-5">
        <h2 className="text-[15px] font-semibold text-ink">Plan</h2>
        <dl className="mt-1 text-[14px]">
          {planOf(item, now).map((r, i) => (
            <div key={`${r.when}-${i}`} className="flex items-baseline justify-between gap-4 border-b border-black/[0.06] py-2 last:border-b-0">
              <dt className="text-[#5c566b]">{r.when}</dt>
              <dd className={`text-right font-semibold tabular-nums ${r.accent ? "text-plum" : "text-ink"}`}>{r.what}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-6 text-[15px] font-semibold text-ink">Latest message</h2>
        {thread && last ? (
          <div className="mt-2">
            <Link
              href={`/sell/messages/${thread.id}`}
              className="block rounded-xl bg-[#f7f6f4] px-3.5 py-3 outline-none transition-colors hover:bg-[#f0eeea] focus-visible:ring-2 focus-visible:ring-plum"
            >
              <span className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                {thread.otherName}
                {unreadIn(thread) ? <span className="rounded-full bg-plum px-1.5 text-[11px] font-semibold text-white">new</span> : null}
              </span>
              <span className="mt-0.5 line-clamp-2 block text-[14px] text-[#3f3a4b]">
                {last.from === "me" ? "You: " : ""}
                {last.body}
              </span>
            </Link>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!reply.trim()) return;
                const body = reply;
                setReply("");
                const err = await send(thread.id, body);
                if (err) {
                  setError(err);
                  setReply(body);
                }
              }}
              className="mt-2 flex gap-2"
            >
              <label className="min-w-0 flex-1">
                <span className="sr-only">Reply to {thread.otherName}</span>
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  maxLength={1000}
                  placeholder={`Reply to ${thread.otherName.split(" ")[0]}`}
                  className="h-11 w-full rounded-xl bg-white px-3.5 text-[15px] text-ink ring-1 ring-black/15 outline-none placeholder:text-[#8a8494] focus:ring-2 focus:ring-plum"
                />
              </label>
              <button
                type="submit"
                disabled={!reply.trim()}
                aria-label="Send reply"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-plum text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#c9b8f0]"
              >
                <SendHorizontal className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        ) : (
          <p className="mt-1 text-[14px] text-[#5c566b]">No messages yet.</p>
        )}
      </section>
    </article>
  );
}
