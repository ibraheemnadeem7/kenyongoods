"use client";

import { ArrowLeft, ExternalLink, Pencil, SendHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useMarket } from "@/components/market/market-store";
import { lastAt, unreadIn } from "@/components/market/thread-types";
import { planOf } from "@/components/seller/console/plan-rows";
import { curveName } from "@/components/seller/new/draft";
import { ME, UNDO_WINDOW, coverOf, currentPrice, spanShort, topBid } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";
import { firstAsk, lineOpen } from "@/lib/market/line";

import { useV10Base } from "./use-v10-base";
import { v } from "./v10-ui";
import { V10RatePrompt } from "./v10-rate-prompt";
import { V10SoldToPicker } from "./v10-sold-to-picker";

// /v2/sell/[id] in the v10 look (same contents as v8/seller-listing.tsx): one of your listings. The photo (opens the
// buyer view) on the left; on the right the title, price, the actions (Mark as sold, Accept bid, Undo free, Mark given
// away, Edit, Remove), then cards for the price plan, who is in line and the latest message with a reply box.
export function V10SellerListing({ id }: { id: string }) {
  const base = useV10Base();
  const { now, listings, threads, send, markSold, giveAway, undoFree, remove } = useMarket();
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [picking, setPicking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const act = async (p: Promise<string | null>) => setError((await p) ?? "");

  const back = (href: string) => (
    <Link href={href} className={`inline-flex items-center gap-1.5 rounded-sm text-sm text-zinc-500 hover:text-zinc-900 ${v.focus}`}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to your listings
    </Link>
  );
  const card = (title: ReactNode, body: ReactNode, note?: ReactNode) => (
    <section className={`${v.card} overflow-hidden`}>
      <div className="border-b border-zinc-200 px-4 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {note ? <p className="mt-0.5 text-xs text-zinc-500">{note}</p> : null}
      </div>
      {body}
    </section>
  );

  if (now === null) {
    return (
      <div>
        {back(`${base}/sell`)}
        <div aria-hidden="true" className="mt-4 grid gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-xl bg-zinc-100" />
          <div className="h-64 animate-pulse rounded-xl bg-zinc-100" />
        </div>
      </div>
    );
  }

  const item = listings.find((l) => l.id === id && l.sellerId === ME);
  if (!item) {
    return (
      <div>
        {back(`${base}/sell`)}
        <p className="mt-16 text-center text-sm font-medium">We couldn&rsquo;t find that listing.</p>
      </div>
    );
  }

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
  const primary = `${v.btn} ${v.primary} ${v.md}`;
  const main =
    item.status === "active" && item.format !== "auction" ? (
      <button type="button" onClick={() => setPicking(true)} className={primary}>
        Mark as sold
      </button>
    ) : item.status === "active" && top ? (
      <button type="button" onClick={() => void act(markSold(item.id))} className={primary}>
        Accept ${top.amount} bid
      </button>
    ) : undoLeft > 0 ? (
      <button type="button" onClick={() => void act(undoFree(item.id))} className={primary}>
        Undo free
      </button>
    ) : item.status === "free" ? (
      <button type="button" onClick={() => setPicking(true)} className={primary}>
        Mark given away
      </button>
    ) : null;

  return (
    <div>
      {back(`${base}/sell?tab=${item.status}`)}
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <Link
            href={`${base}/listings/${item.id}`}
            aria-label={`See ${item.title} as buyers do`}
            className={`relative block aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 ${v.focus}`}
          >
            <ListingPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="(min-width: 768px) 480px, 100vw" priority />
            <span className={`${v.btn} ${v.outline} ${v.sm} absolute bottom-3 left-3 bg-white/95`}>
              <ExternalLink aria-hidden="true" />
              Buyer view
            </span>
          </Link>
        </div>

        <div className="min-w-0 space-y-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-lg font-semibold">
              {item.status === "free" ? (
                <span className="text-(--w-free)">Free</span>
              ) : (
                <span className="tabular-nums">{item.status === "sold" ? (item.soldFor ? `Sold for $${item.soldFor}` : "Given away") : `$${price}`}</span>
              )}
              {sub ? <span className="text-sm font-normal text-zinc-500">{sub}</span> : null}
              {item.status === "sold" && item.soldTo ? (
                <span className="text-sm font-normal text-zinc-500">
                  to{" "}
                  <Link href={`${base}/u/${item.soldTo}`} className={`rounded-sm font-medium text-zinc-900 underline underline-offset-4 ${v.focus}`}>
                    {item.soldToName ?? "the buyer"}
                  </Link>
                </span>
              ) : null}
            </p>

            <div className="mt-4">
              {picking ? (
                <div>
                  <V10SoldToPicker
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
                <div className="flex flex-wrap items-center gap-2">
                  {main}
                  <Link href={`${base}/sell/${item.id}/edit`} aria-label={`Edit ${item.title}`} className={`${v.btn} ${v.outline} ${v.md}`}>
                    <Pencil aria-hidden="true" />
                    Edit
                  </Link>
                  {removing ? (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          const err = await remove(item.id);
                          if (err) setError(err);
                          else router.push(`${base}/sell`);
                        }}
                        className={`${v.btn} ${v.md} bg-red-600 text-white shadow-xs hover:bg-red-700`}
                      >
                        Remove
                      </button>
                      <button type="button" onClick={() => setRemoving(false)} className={`${v.btn} ${v.ghost} ${v.md}`}>
                        Keep
                      </button>
                    </>
                  ) : (
                    <button type="button" aria-label={`Remove ${item.title}`} onClick={() => setRemoving(true)} className={`${v.btn} ${v.outline} size-9`}>
                      <Trash2 aria-hidden="true" />
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <V10RatePrompt saleId={item.id} />
                </div>
              )}
              {error ? (
                <p role="alert" className="mt-3 text-sm font-medium text-red-600">
                  {error}
                </p>
              ) : null}
            </div>
          </div>

          {card(
            "Price plan",
            <dl className="divide-y divide-zinc-100">
              {planOf(item, now).map((r, i) => (
                <div key={`${r.when}-${i}`} className="flex min-h-10 items-center gap-4 px-4 text-sm">
                  <dt className="flex-1 text-zinc-600">{r.when}</dt>
                  <dd className={`text-right font-medium tabular-nums ${r.accent ? "text-(--w-free)" : ""}`}>{r.what}</dd>
                </div>
              ))}
            </dl>,
          )}

          {showLine
            ? card(
                <>
                  In line <span className="font-normal text-zinc-500">({line.length})</span>
                </>,
                <ol className="divide-y divide-zinc-100">
                  {line.map((t) => {
                    const lastMsg = t.messages[t.messages.length - 1];
                    const first = firstAsk(t);
                    const unread = unreadIn(t);
                    return (
                      <li key={t.id}>
                        <Link href={`${base}/messages/${t.id}?tab=selling`} className={`flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 ${v.focus}`}>
                          <span
                            aria-hidden="true"
                            className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${t.place === 1 ? "bg-(--w-brand) text-white" : "bg-(--w-tint) text-(--w-brand)"}`}
                          >
                            #{t.place}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-sm font-medium">
                              <span className="sr-only">Number {t.place}: </span>
                              <span className="truncate">{t.otherName}</span>
                              {unread ? <span className="size-2 shrink-0 rounded-full bg-(--w-brand)" aria-label={`${unread} new`} /> : null}
                              {first !== null ? (
                                <span className="ml-auto shrink-0 text-xs font-normal text-zinc-500">first messaged {spanShort(now - first)} ago</span>
                              ) : null}
                            </span>
                            {lastMsg ? (
                              <span className="block truncate text-xs text-zinc-500">
                                {lastMsg.from === "me" && !lastMsg.auto ? "You: " : ""}
                                {lastMsg.body}
                              </span>
                            ) : null}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>,
                "In the order they first messaged you. Each person only sees their own number.",
              )
            : null}

          {card(
            "Latest message",
            thread && last ? (
              <div className="p-4">
                <Link href={`${base}/messages/${thread.id}?tab=selling`} className={`-mx-2 block rounded-md px-2 py-1.5 hover:bg-zinc-50 ${v.focus}`}>
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {thread.otherName}
                    {unreadIn(thread) ? <span className="size-2 rounded-full bg-(--w-brand)" aria-label="new" /> : null}
                  </span>
                  <span className="block truncate text-xs text-zinc-500">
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
                      className={v.input}
                    />
                  </label>
                  <button type="submit" disabled={!reply.trim()} aria-label="Send reply" className={`${v.btn} ${v.primary} size-9`}>
                    <SendHorizontal aria-hidden="true" />
                  </button>
                </form>
              </div>
            ) : (
              <p className="px-4 py-3 text-sm text-zinc-500">No messages yet.</p>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
