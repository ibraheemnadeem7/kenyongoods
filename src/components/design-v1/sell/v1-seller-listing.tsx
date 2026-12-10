"use client";

import { ArrowUpRight, CalendarClock, ChevronRight, Eye, MessageCircle, Pencil, SendHorizontal, TrendingDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { categoryNames } from "@/lib/market/filters";
import { useMarket } from "../../market/market-store";
import { lastAt, unreadIn } from "../../market/thread-types";
import { RatePrompt } from "../../profile/rate-prompt";
import { nextOf, planOf } from "../../seller/console/plan-rows";
import { curveName } from "../../seller/new/draft";
import { SellerPhoto } from "../../seller/seller-photo";
import { ME, UNDO_WINDOW, coverOf, currentPrice, topBid } from "../../seller/seller-data";
import { V1Tiles } from "../v1-tiles";
import { v1Divider, v1Font, v1Primary, v1Secondary } from "../v1-ui";
import { V1RemoveButton } from "./v1-remove-button";
import { V1SoldToPicker } from "./v1-sold-to-picker";

const statusLabel = { active: "For sale", free: "Free", sold: "Sold" } as const;

// Design v1 /design/v1/sell/[id] (2026-10-30): one of your listings, laid out like the buyer page. Photo on the
// left (with a Buyer view link); on the right a category label and status, title, price, four tiles (views,
// messages, plan, what's next), the actions (Mark as sold / Accept bid / Undo free, Edit, Remove), the dated price
// plan and the latest buyer message with a reply box. Same behavior as ListingView. Edit still opens the current
// form (/sell/[id]/edit) until it gets a v1 design.
export function V1SellerListing({ id }: { id: string }) {
  const { now, listings, threads, send, markSold, giveAway, undoFree, remove } = useMarket();
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");
  const act = async (p: Promise<string | null>) => setError((await p) ?? "");

  if (now === null) {
    return (
      <div className={`grid gap-10 pt-2 md:grid-cols-2 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] ${v1Font}`} aria-hidden="true">
        <div className="aspect-square animate-pulse rounded-2xl bg-[#f3f3f3]" />
        <div className="h-96 animate-pulse rounded-2xl bg-[#f3f3f3]" />
      </div>
    );
  }

  const item = listings.find((l) => l.id === id && l.sellerId === ME);
  if (!item) {
    return (
      <div className={`mt-12 text-center ${v1Font}`}>
        <p className="text-[18px] font-bold text-[#111111]">We couldn&rsquo;t find that listing.</p>
        <Link href="/design/v1/sell" className="mt-1 inline-flex text-[15px] font-semibold text-[#111111] underline underline-offset-4 hover:opacity-70">
          Back to your listings
        </Link>
      </div>
    );
  }

  // People who messaged you about this listing, newest first: the likely buyers.
  const mineThreads = threads.filter((t) => t.listingId === item.id && t.role === "selling" && t.messages.length).sort((a, b) => lastAt(b) - lastAt(a));
  const askers = [...new Map(mineThreads.map((t) => [t.otherId, { id: t.otherId, name: t.otherName }])).values()];
  const thread = mineThreads[0];
  const last = thread?.messages[thread.messages.length - 1];

  const price = currentPrice(item, now);
  const top = item.format === "auction" ? topBid(item) : null;
  const undoLeft = item.status === "free" && item.changedAt ? item.changedAt + UNDO_WINDOW - now : 0;
  const next = nextOf(item, now);
  const plan = item.format === "auction" ? "Auction" : curveName(item.curve);
  const sub =
    item.status !== "active"
      ? ""
      : item.format === "auction"
        ? top
          ? `top bid · ${item.bids.length} bid${item.bids.length === 1 ? "" : "s"}`
          : "starting bid · no bids yet"
        : item.curve === "fixed"
          ? "firm price"
          : `from $${item.startPrice}`;

  return (
    <article aria-labelledby="v1-sell-h" className={`text-[#111111] ${v1Font}`}>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[14px] text-[#707070]">
        <Link href={`/design/v1/sell${item.status === "active" ? "" : `?tab=${item.status}`}`} className="hover:text-[#111111] hover:underline">
          Your listings
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-[#111111]">{item.title}</span>
      </nav>

      <div className="mt-4 grid items-start gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-14">
        <Link
          href={`/design/v1/listings/${item.id}`}
          aria-label={`See ${item.title} as buyers do`}
          className="group relative block aspect-square w-full max-w-[520px] overflow-hidden rounded-2xl bg-[#f3f3f3] outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] md:sticky md:top-28"
        >
          <SellerPhoto {...coverOf(item)} title={item.title} category={item.category} sizes="(min-width: 768px) 520px, 100vw" zoom priority />
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-semibold backdrop-blur-sm">
            Buyer view
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
        </Link>

        <div className="lg:max-w-[520px]">
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#707070]">
            {categoryNames[item.category]}
            <span
              className={`rounded-[4px] px-1.5 py-0.5 text-[11px] tracking-[0.04em] text-white ${
                item.status === "free" ? "bg-[#1b6b43]" : item.status === "sold" ? "bg-[#707070]" : "bg-[#111111]"
              }`}
            >
              {item.status === "active" && item.format === "auction" ? "Auction" : statusLabel[item.status]}
            </span>
          </p>
          <h1 id="v1-sell-h" className="mt-1.5 text-[22px] font-semibold leading-snug tracking-[-0.01em] sm:text-[24px]">
            {item.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {item.status === "free" ? (
              <span className="text-[34px] font-bold leading-tight tracking-[-0.02em] text-[#1b6b43]">Free</span>
            ) : (
              <span className="text-[34px] font-bold leading-tight tabular-nums tracking-[-0.02em]">
                {item.status === "sold" ? (item.soldFor ? `Sold for $${item.soldFor}` : "Given away") : `$${price}`}
              </span>
            )}
            {sub ? <span className="text-[15px] text-[#707070]">{sub}</span> : null}
            {item.status === "sold" && item.soldTo ? (
              <span className="text-[15px] text-[#707070]">
                to{" "}
                <Link href={`/u/${item.soldTo}`} className="font-semibold text-[#111111] hover:underline">
                  {item.soldToName ?? "the buyer"}
                </Link>
              </span>
            ) : null}
          </p>

          <div className="mt-5">
            <V1Tiles
              items={[
                { icon: Eye, label: "Views", value: String(item.views) },
                { icon: MessageCircle, label: "Messages", value: String(item.messages) },
                { icon: TrendingDown, label: "Price plan", value: plan },
                { icon: CalendarClock, label: "Next", value: next.text, accent: next.drop },
              ]}
            />
          </div>

          <div className="mt-6">
            {picking ? (
              <V1SoldToPicker
                people={askers}
                free={item.status === "free"}
                onCancel={() => setPicking(false)}
                onPick={(buyer) => {
                  void act(item.status === "free" ? giveAway(item.id, buyer) : markSold(item.id, buyer));
                  setPicking(false);
                }}
              />
            ) : item.status !== "sold" ? (
              <div className="space-y-2">
                {item.status === "active" && item.format !== "auction" ? (
                  <button type="button" onClick={() => setPicking(true)} className={v1Primary}>
                    Mark as sold
                  </button>
                ) : null}
                {item.status === "active" && top ? (
                  <button type="button" onClick={() => void act(markSold(item.id))} className={v1Primary}>
                    Accept ${top.amount} bid
                  </button>
                ) : null}
                {item.status === "free" ? (
                  <button type="button" onClick={() => setPicking(true)} className={v1Primary}>
                    Mark given away
                  </button>
                ) : null}
                {undoLeft > 0 ? (
                  <button type="button" onClick={() => void act(undoFree(item.id))} className={v1Secondary}>
                    Undo free
                  </button>
                ) : null}
                <div className="flex gap-2">
                  <Link href={`/sell/${item.id}/edit`} aria-label={`Edit ${item.title}`} className={`${v1Secondary} flex-1`}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit listing
                  </Link>
                  <V1RemoveButton
                    title={item.title}
                    onRemove={async () => {
                      const err = await remove(item.id);
                      if (err) setError(err);
                      else router.push("/design/v1/sell");
                    }}
                  />
                </div>
              </div>
            ) : (
              <RatePrompt saleId={item.id} />
            )}
            {error ? (
              <p role="alert" className="mt-3 text-[14px] font-semibold text-[#b42318]">
                {error}
              </p>
            ) : null}
          </div>

          <section aria-labelledby="v1-plan-h" className={`mt-6 py-5 ${v1Divider}`}>
            <h2 id="v1-plan-h" className="text-[16px] font-bold">
              {item.status === "active" ? "Price plan" : "Details"}
            </h2>
            <dl className="mt-2 text-[15px]">
              {planOf(item, now).map((r, i) => (
                <div key={`${r.when}-${i}`} className="flex items-baseline justify-between gap-4 border-b border-[#f0f0f0] py-2.5 last:border-b-0">
                  <dt className="text-[#707070]">{r.when}</dt>
                  <dd className={`text-right font-semibold tabular-nums ${r.accent ? "text-[#6D28D9]" : ""}`}>{r.what}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="v1-msg-h" className={`py-5 ${v1Divider}`}>
            <h2 id="v1-msg-h" className="text-[16px] font-bold">
              Latest message
            </h2>
            {thread && last ? (
              <div className="mt-3">
                <Link
                  href={`/design/v1/sell/messages/${thread.id}`}
                  className="block rounded-xl bg-[#f5f5f5] px-4 py-3 outline-none transition-colors hover:bg-[#eeeeee] focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
                >
                  <span className="flex items-center gap-2 text-[15px] font-semibold">
                    {thread.otherName}
                    {unreadIn(thread) ? <span className="rounded-full bg-[#6D28D9] px-2 py-0.5 text-[11px] font-bold text-white">New</span> : null}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[14px] text-[#444444]">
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
                      className="h-12 w-full rounded-[4px] border border-[#d4d4d4] bg-white px-3.5 text-[15px] outline-none placeholder:text-[#8a8a8a] focus:border-[#111111]"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={!reply.trim()}
                    aria-label="Send reply"
                    className="flex size-12 shrink-0 items-center justify-center rounded-[4px] bg-[#111111] text-white outline-none transition-colors hover:bg-[#333333] focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#cfcfcf]"
                  >
                    <SendHorizontal className="size-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            ) : (
              <p className="mt-1 text-[15px] text-[#707070]">No messages yet.</p>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
