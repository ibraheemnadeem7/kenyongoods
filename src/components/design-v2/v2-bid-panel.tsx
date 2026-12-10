"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { useMarket } from "../market/market-store";
import { ME, minNextBid, spanShort, topBid, type MarketListing } from "../seller/seller-data";
import { v2Button } from "./v2-ui";

// Design v2 bidding (same rules as v1 and v7): whole dollars, at least $1 over the top bid. A note on where you stand
// (green for top bidder, amber for outbid), a $ field with a purple Place bid button, the minimum next bid, and the
// bid history with the leading bid in purple and your bids marked "You".
export function V2BidPanel({ item, now }: { item: MarketListing; now: number }) {
  const { placeBid } = useMarket();
  const min = minNextBid(item);
  const [amount, setAmount] = useState(String(min));
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<number | null>(null);

  const top = topBid(item);
  const mineTop = top?.by === ME;
  const myBest = item.bids.filter((b) => b.by === ME).reduce((n, b) => Math.max(n, b.amount), 0);
  const history = [...item.bids].reverse();

  const submit = async (e: React.FormEvent) => {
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
  };

  return (
    <div>
      {mineTop ? (
        <p role="status" className="mb-3 flex items-center gap-2 rounded-[8px] bg-(--gg-free-tint) px-3 py-2.5 text-[14px] font-semibold text-(--gg-success-ink)">
          <Check className="size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          {placed ? `Your $${placed} bid is in. ` : ""}You&rsquo;re the top bidder.
        </p>
      ) : myBest ? (
        <p role="status" className="mb-3 rounded-[8px] bg-(--gg-warning-tint) px-3 py-2.5 text-[14px] font-semibold text-(--gg-warning-ink)">
          You&rsquo;ve been outbid. Your best was ${myBest}.
        </p>
      ) : null}

      <form onSubmit={submit} className="flex items-stretch gap-2" noValidate>
        <label className="flex h-12 min-w-0 flex-1 items-center rounded-[8px] bg-(--gg-surface) px-3.5 shadow-[inset_0_0_0_1px_var(--gg-control)] focus-within:shadow-[inset_0_0_0_1px_var(--gg-brand),0_0_0_3px_var(--gg-brand-tint)]">
          <span className="sr-only">Your bid in dollars</span>
          <span className="font-semibold text-(--gg-muted)" aria-hidden="true">
            $
          </span>
          <input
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
            aria-describedby="v2-bid-help"
            className="w-full bg-transparent pl-1 text-[16px] font-semibold tabular-nums text-(--gg-ink) outline-none"
          />
        </label>
        <button type="submit" className={`${v2Button("primary")} shrink-0`}>
          Place bid
        </button>
      </form>
      <p id="v2-bid-help" className={`mt-2 text-[13px] ${error ? "font-semibold text-(--gg-danger)" : "text-(--gg-muted)"}`} aria-live="polite">
        {error || `Minimum next bid $${min}. The highest bid when the auction ends wins.`}
      </p>

      <div className="mt-5 border-t border-(--gg-line) pt-3.5">
        <h2 className="gg-label">Bid history</h2>
        {history.length ? (
          <ol className="mt-2 text-[14px]">
            {history.slice(0, 6).map((b, i) => (
              <li key={`${b.at}-${i}`} className="grid grid-cols-[minmax(0,1fr)_auto_64px] items-baseline gap-3 border-t border-dashed border-(--gg-line) py-[7px] first:border-t-0">
                <span className={`truncate ${b.by === ME ? "font-semibold" : ""}`}>{b.by === ME ? "You" : b.name}</span>
                <span className="gg-mono text-[12px] text-(--gg-muted)">{spanShort(now - b.at)} ago</span>
                <span className={`text-right font-semibold tabular-nums ${i === 0 ? "text-(--gg-brand-ink)" : ""}`}>${b.amount}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-1.5 text-[14px] text-(--gg-muted)">No bids yet. Be the first.</p>
        )}
      </div>
    </div>
  );
}
