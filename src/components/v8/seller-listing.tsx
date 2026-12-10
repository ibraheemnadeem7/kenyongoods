"use client";

import { ArrowLeft, ExternalLink, Pencil, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { lastAt, unreadIn } from "@/components/market/thread-types";
import { planOf } from "@/components/seller/console/plan-rows";
import { curveName } from "@/components/seller/new/draft";
import { ME, UNDO_WINDOW, coverOf, currentPrice, spanShort, topBid } from "@/components/seller/seller-data";
import { firstAsk, lineOpen } from "@/lib/market/line";

import { ListingPhoto } from "./listing-photo";
import { RatePrompt } from "./rate-prompt";
import { RemoveButton } from "./remove-button";
import { SoldToPicker } from "./sold-to-picker";
import { ui } from "./ui";

// /sell/[id] (docs/feature-inventory.md 4.6): one of your listings. Photo (opens the buyer view), title, price and
// the actions on the left; the plan, the line and the latest buyer message with a reply box on the right.
// In line (2026-12-09): while a Buy now or Free item is for sale, everyone who messaged, in the order they first
// did (#1 messaged first), each opening their conversation. Mark as sold lists them in that order too.
export function SellerListing({ id }: { id: string }) {
  const { now, listings, threads, send, markSold, giveAway, undoFree, remove } = useMarket();
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");
  const act = async (p: Promise<string | null>) => setError((await p) ?? "");

  const back = (href: string) => (
    <Link href={href} className={ui.backLink}>
      <ArrowLeft className="size-5" aria-hidden="true" />
      Back to listings
    </Link>
  );

  if (now === null) {
    return (
      <div>
        {back("/sell")}
        <div aria-hidden="true" className="mt-4 grid gap-8 md:grid-cols-2">
          <div className="aspect-square rounded-km-photo bg-km-skeleton" />
          <div className="h-64 rounded-km-panel bg-km-skeleton" />
        </div>
      </div>
    );
  }

  const item = listings.find((l) => l.id === id && l.sellerId === ME);
  if (!item) {
    return (
      <div>
        {back("/sell")}
        <p className={`mt-16 text-center ${ui.h3}`}>We couldn&rsquo;t find that listing.</p>
      </div>
    );
  }

  // People who messaged you about this listing, newest first: the likely buyers.
  const mineThreads = threads.filter((t) => t.listingId === item.id && t.role === "selling" && t.messages.length).sort((a, b) => lastAt(b) - lastAt(a));
  const line = mineThreads.filter((t) => t.place).sort((a, b) => (a.place ?? 0) - (b.place ?? 0));
  const showLine = lineOpen(item) && line.length > 0;
  const askers = [...new Map([...line, ...mineThreads].map((t) => [t.otherId, { id: t.otherId, name: t.otherName }])).values()];
  const thread = mineThreads[0];
  const last = thread?.messages[thread.messages.length - 1];
  const price = currentPrice(item, now);
  const top = item.format === "auction" ? topBid(item) : null;
  const undoLeft = item.status === "free" && item.changedAt ? item.changedAt + UNDO_WINDOW - now : 0;
  const sub =
    item.status !== "active"
      ? ""
      : item.format === "auction"
        ? top
          ? `top bid, ${item.bids.length} bid${item.bids.length === 1 ? "" : "s"}`
          : "starting bid, no bids yet"
        : item.curve === "fixed"
          ? "Firm"
          : `${curveName(item.curve)} from $${item.startPrice}`;

  // The one black action, when there is one.
  const primary =
    item.status === "active" && item.format !== "auction" ? (
      <button type="button" onClick={() => setPicking(true)} className={ui.primaryPill}>
        Mark as sold
      </button>
    ) : item.status === "active" && top ? (
      <button type="button" onClick={() => void act(markSold(item.id))} className={ui.primaryPill}>
        Accept ${top.amount} bid
      </button>
    ) : undoLeft > 0 ? (
      <button type="button" onClick={() => void act(undoFree(item.id))} className={ui.primaryPill}>
        Undo free
      </button>
    ) : item.status === "free" ? (
      <button type="button" onClick={() => setPicking(true)} className={ui.primaryPill}>
        Mark given away
      </button>
    ) : null;

  return (
    <div>
      {back(`/sell?tab=${item.status}`)}
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
        <div>
          <Link
            href={`/listings/${item.id}`}
            aria-label={`See ${item.title} as buyers do`}
            className="group relative block aspect-square overflow-hidden rounded-km-photo bg-km-fill outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
          >
            <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="(min-width: 768px) 480px, 100vw" priority />
            <span className="absolute bottom-3 left-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[14px] font-medium shadow-km-float">
              <ExternalLink className="size-4" aria-hidden="true" />
              Buyer view
            </span>
          </Link>
        </div>

        <div className="min-w-0">
          <h1 className={ui.h1}>{item.title}</h1>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-[18px] font-medium">
            {item.status === "free" ? (
              <span className="text-km-green">Free</span>
            ) : (
              <span className="tabular-nums">{item.status === "sold" ? (item.soldFor ? `Sold for $${item.soldFor}` : "Given away") : `$${price}`}</span>
            )}
            {sub ? <span className="text-[16px] font-normal text-km-text-3">{sub}</span> : null}
            {item.status === "sold" && item.soldTo ? (
              <span className="text-[16px] font-normal text-km-text-3">
                to{" "}
                <Link href={`/u/${item.soldTo}`} className={ui.textLink}>
                  {item.soldToName ?? "the buyer"}
                </Link>
              </span>
            ) : null}
          </p>

          <div className="mt-6">
            {picking ? (
              <SoldToPicker
                people={askers}
                free={item.status === "free"}
                onCancel={() => setPicking(false)}
                onPick={(buyer) => {
                  void act(item.status === "free" ? giveAway(item.id, buyer) : markSold(item.id, buyer));
                  setPicking(false);
                }}
              />
            ) : item.status !== "sold" ? (
              <div className="flex flex-wrap items-center gap-2">
                {primary}
                <Link href={`/sell/${item.id}/edit`} aria-label={`Edit ${item.title}`} className={ui.secondaryPill}>
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit
                </Link>
                <RemoveButton
                  title={item.title}
                  onRemove={async () => {
                    const err = await remove(item.id);
                    if (err) setError(err);
                    else router.push("/sell");
                  }}
                />
              </div>
            ) : (
              <RatePrompt saleId={item.id} />
            )}
            {error ? (
              <p role="alert" className={`mt-3 ${ui.error}`}>
                {error}
              </p>
            ) : null}
          </div>

          <div className={`mt-8 ${ui.divider}`} />

          <section aria-labelledby="plan-h" className="mt-6">
            <h2 id="plan-h" className={ui.h3}>
              Plan
            </h2>
            <dl className={`mt-2 ${ui.rows} border-b border-km-line`}>
              {planOf(item, now).map((r, i) => (
                <div key={`${r.when}-${i}`} className="flex min-h-12 items-center gap-4 text-[16px]">
                  <dt className="flex-1 text-km-text-2">{r.when}</dt>
                  <dd className={`text-right font-medium tabular-nums ${r.accent ? "text-km-green" : ""}`}>{r.what}</dd>
                </div>
              ))}
            </dl>
          </section>

          {showLine ? (
            <section aria-labelledby="line-h" className="mt-8">
              <h2 id="line-h" className={ui.h3}>
                In line <span className="font-normal text-km-text-3">({line.length})</span>
              </h2>
              <p className={`mt-1 ${ui.meta}`}>In the order they first messaged you. Each person only sees their own number.</p>
              <ol className="mt-2 border-t border-km-line">
                {line.map((t) => {
                  const lastMsg = t.messages[t.messages.length - 1];
                  const first = firstAsk(t);
                  const unread = unreadIn(t);
                  return (
                    <li key={t.id} className="border-b border-km-line">
                      <Link
                        href={`/sell/messages/${t.id}`}
                        className="-mx-2 flex items-center gap-3 rounded-km-input px-2 py-3 outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink"
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[14px] font-bold ${t.place === 1 ? "bg-(--w-brand) text-white" : "bg-(--w-tint) text-(--w-brand)"}`}
                        >
                          #{t.place}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 text-[16px] font-medium">
                            <span className="sr-only">Number {t.place}: </span>
                            <span className="truncate">{t.otherName}</span>
                            {unread ? <span className="size-2.5 shrink-0 rounded-full bg-km-green" aria-label={`${unread} new`} /> : null}
                            {first !== null ? <span className="ml-auto shrink-0 text-[12px] font-normal text-km-text-3">first messaged {spanShort(now - first)} ago</span> : null}
                          </span>
                          {lastMsg ? (
                            <span className="block truncate text-[14px] text-km-text-3">
                              {lastMsg.from === "me" && !lastMsg.auto ? "You: " : ""}
                              {lastMsg.body}
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : null}

          <section aria-labelledby="msg-h" className="mt-8">
            <h2 id="msg-h" className={ui.h3}>
              Latest message
            </h2>
            {thread && last ? (
              <div className="mt-2">
                <Link href={`/sell/messages/${thread.id}`} className="-mx-2 block rounded-km-input px-2 py-2 outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink">
                  <span className="flex items-center gap-2 text-[16px] font-medium">
                    {thread.otherName}
                    {unreadIn(thread) ? <span className="size-2.5 rounded-full bg-km-green" aria-label="new" /> : null}
                  </span>
                  <span className="block truncate text-[14px] text-km-text-3">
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
                  className="mt-2 flex items-center gap-2"
                >
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">Reply to {thread.otherName}</span>
                    <input
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      maxLength={1000}
                      placeholder={`Reply to ${thread.otherName.split(" ")[0]}`}
                      className="h-11 w-full rounded-full bg-km-fill px-4 text-[16px] outline-none placeholder:text-km-text-3 focus-visible:outline-2 focus-visible:outline-km-ink"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    aria-label="Send reply"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-km-button text-white outline-none hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink disabled:opacity-40 sm:size-10"
                  >
                    <SendHorizontal className="size-5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            ) : (
              <p className={`mt-2 ${ui.meta}`}>No messages yet.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
