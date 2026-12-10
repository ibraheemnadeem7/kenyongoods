"use client";

import { useState } from "react";

import { useMarket } from "../market/market-store";
import { ME, minNextBid, spanShort, topBid, type MarketListing } from "../seller/seller-data";
import { v1Divider } from "./v1-ui";

// Design v1 bidding (same rules as the v7 BidPanel): whole dollars, at least $1 over the top bid. A square bid box
// with a black Place bid button, a note on where you stand, and the bid history with the leading bid in purple.
export function V1BidPanel({ item, now }: { item: MarketListing; now: number }) {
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
        <p role="status" className="mb-3 rounded-[4px] bg-[#e9f6ef] px-3.5 py-2.5 text-[14px] font-semibold text-[#14653a]">
          {placed ? `Your $${placed} bid is in. ` : ""}You&rsquo;re the top bidder.
        </p>
      ) : myBest ? (
        <p role="status" className="mb-3 rounded-[4px] bg-[#fff4d6] px-3.5 py-2.5 text-[14px] font-semibold text-[#6b4e00]">
          You&rsquo;ve been outbid. Your best was ${myBest}.
        </p>
      ) : null}

      <form onSubmit={submit} className="flex items-stretch gap-2" noValidate>
        <label className="flex h-12 min-w-0 flex-1 items-center rounded-[4px] border border-[#d4d4d4] bg-white px-3.5 focus-within:border-[#111111]">
          <span className="sr-only">Your bid in dollars</span>
          <span className="text-[16px] font-semibold text-[#707070]" aria-hidden="true">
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
            aria-describedby="v1-bid-help"
            className="w-full bg-transparent pl-1 text-[16px] font-semibold tabular-nums text-[#111111] outline-none"
          />
        </label>
        <button
          type="submit"
          className="h-12 shrink-0 rounded-[4px] bg-[#111111] px-6 text-[15px] font-semibold text-white outline-none transition-colors hover:bg-[#333333] focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2"
        >
          Place bid
        </button>
      </form>
      <p id="v1-bid-help" className={`mt-2 text-[13px] ${error ? "font-semibold text-[#b42318]" : "text-[#707070]"}`} aria-live="polite">
        {error || `Minimum next bid $${min}. The highest bid when the auction ends wins.`}
      </p>

      <div className={`mt-5 pt-4 ${v1Divider}`}>
        <h2 className="text-[14px] font-bold">Bid history</h2>
        {history.length ? (
          <ol className="mt-1.5 text-[14px]">
            {history.slice(0, 6).map((b, i) => (
              <li key={`${b.at}-${i}`} className="flex items-center gap-3 py-1.5">
                <span className={`flex-1 truncate ${b.by === ME ? "font-semibold" : ""}`}>{b.by === ME ? "You" : b.name}</span>
                <span className="text-[13px] text-[#707070]">{spanShort(now - b.at)} ago</span>
                <span className={`w-14 text-right font-semibold tabular-nums ${i === 0 ? "text-[#6D28D9]" : ""}`}>${b.amount}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-1 text-[14px] text-[#707070]">No bids yet. Be the first.</p>
        )}
      </div>
    </div>
  );
}
