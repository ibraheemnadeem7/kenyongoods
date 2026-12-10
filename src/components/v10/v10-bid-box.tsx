"use client";

import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { ME, minNextBid, spanShort, topBid, type MarketListing } from "@/components/seller/seller-data";

import { v } from "./v10-ui";

// Bidding on an auction in the v10 look: where you stand, a dollar input that starts at the lowest allowed bid, the
// help line (or the error), and the bid history as a small table. The "Place bid" button lives in the page's action
// area and submits this form by its id.
export function V10BidBox({ item, now, formId }: { item: MarketListing; now: number; formId: string }) {
  const { placeBid } = useMarket();
  const min = minNextBid(item);
  const [amount, setAmount] = useState(String(min));
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<number | null>(null);

  const top = topBid(item);
  const mineTop = top?.by === ME;
  const myBest = item.bids.filter((b) => b.by === ME).reduce((n, b) => Math.max(n, b.amount), 0);
  const history = [...item.bids].reverse();

  return (
    <section aria-labelledby="v10-bids-h">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="v10-bids-h" className="text-sm font-semibold text-zinc-900">
          Bids
        </h2>
        <p className="text-[13px] text-zinc-500">{history.length ? `${history.length} bid${history.length === 1 ? "" : "s"} so far` : "No bids yet. Be the first."}</p>
      </div>

      {mineTop ? (
        <p role="status" className="mt-2 text-sm font-medium text-(--w-free)">
          {placed ? `Your $${placed} bid is in. ` : ""}You&rsquo;re the top bidder.
        </p>
      ) : myBest ? (
        <p role="status" className="mt-2 text-sm font-medium text-red-600">
          You&rsquo;ve been outbid. Your best was ${myBest}.
        </p>
      ) : null}

      <form
        id={formId}
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          const n = Number(amount);
          const err = await placeBid(item.id, n);
          if (err) {
            setError(err);
            setPlaced(null);
            return;
          }
          setError("");
          setPlaced(n);
          setAmount(String(n + 1));
        }}
        className="mt-3"
      >
        <label className="text-sm font-medium text-zinc-900" htmlFor={`${formId}-amount`}>
          Your bid
        </label>
        <div className="relative mt-1.5">
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
            $
          </span>
          <input
            id={`${formId}-amount`}
            type="number"
            inputMode="numeric"
            min={min}
            step={1}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            aria-invalid={!!error}
            aria-describedby={`${formId}-help`}
            className={`${v.input} pl-7 tabular-nums ${error ? "border-red-400" : ""}`}
          />
        </div>
        <p id={`${formId}-help`} aria-live="polite" className={`mt-1.5 text-[13px] ${error ? "font-medium text-red-600" : "text-zinc-500"}`}>
          {error || `Bid $${min} or more. The highest bid when the auction ends wins.`}
        </p>
      </form>

      {history.length ? (
        <ol className="mt-3 divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
          {history.slice(0, 6).map((b, i) => (
            <li key={`${b.at}-${i}`} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="flex-1 truncate text-zinc-900">{b.by === ME ? "You" : b.name}</span>
              <span className="text-[13px] text-zinc-500">{spanShort(now - b.at)} ago</span>
              <span className="w-12 text-right font-medium tabular-nums text-zinc-900">${b.amount}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
