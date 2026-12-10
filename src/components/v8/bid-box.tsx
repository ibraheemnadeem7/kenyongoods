"use client";

import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { ME, minNextBid, spanShort, topBid, type MarketListing } from "@/components/seller/seller-data";

import { ui } from "./ui";

// Bidding on an auction (docs/feature-inventory.md 4.2): where you stand, a dollar input that starts at the lowest
// allowed bid, the help line (or the error), and the bid history as hairline rows. The "Place bid" button lives
// in the bottom bar and submits this form by its id.
export function BidBox({ item, now, formId }: { item: MarketListing; now: number; formId: string }) {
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
    <section aria-labelledby="bids-h">
      <h2 id="bids-h" className={ui.h3}>
        Bids
      </h2>
      <p className={`mt-1 ${ui.sub}`}>{history.length ? `${history.length} bid${history.length === 1 ? "" : "s"} so far` : "No bids yet. Be the first."}</p>

      {mineTop ? (
        <p role="status" className="mt-3 text-[16px] font-medium text-km-green">
          {placed ? `Your $${placed} bid is in. ` : ""}You&rsquo;re the top bidder.
        </p>
      ) : myBest ? (
        <p role="status" className="mt-3 text-[16px] font-medium text-km-red">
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
        <label className={ui.label} htmlFor={`${formId}-amount`}>
          Your bid
        </label>
        <div className="relative">
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-[16px] text-km-text-3">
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
            className={`${ui.input} pl-8 tabular-nums`}
          />
        </div>
        <p id={`${formId}-help`} aria-live="polite" className={error ? `mt-1.5 ${ui.error}` : ui.hint}>
          {error || `Bid $${min} or more. The highest bid when the auction ends wins.`}
        </p>
      </form>

      {history.length ? (
        <ol className={`mt-3 ${ui.rows}`}>
          {history.slice(0, 6).map((b, i) => (
            <li key={`${b.at}-${i}`} className="flex min-h-12 items-center gap-3 text-[16px]">
              <span className="flex-1 truncate">{b.by === ME ? "You" : b.name}</span>
              <span className={ui.meta}>{spanShort(now - b.at)} ago</span>
              <span className="w-14 text-right font-medium tabular-nums">${b.amount}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
