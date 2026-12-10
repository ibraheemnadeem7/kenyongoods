"use client";

import { Gavel } from "lucide-react";
import { useState } from "react";

import { useMarket } from "../market/market-store";
import { ME, minNextBid, spanShort, topBid, type MarketListing } from "../seller/seller-data";

// Bidding on an auction: a bid box that starts at the lowest allowed bid, a note on where you stand,
// and the bid history (newest first). Bids are whole dollars, at least $1 over the top bid.
export function BidPanel({ item, now }: { item: MarketListing; now: number }) {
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
        <p role="status" className="mb-3 rounded-xl bg-[#e6f6f3] px-3.5 py-2.5 text-[14px] font-medium text-[#0b5e55]">
          {placed ? `Your $${placed} bid is in. ` : ""}You&rsquo;re the top bidder.
        </p>
      ) : myBest ? (
        <p role="status" className="mb-3 rounded-xl bg-[#fff6db] px-3.5 py-2.5 text-[14px] font-medium text-[#6b4e00]">
          You&rsquo;ve been outbid. Your best was ${myBest}.
        </p>
      ) : null}

      <form onSubmit={submit} className="flex flex-wrap items-stretch gap-2" noValidate>
        <label className="flex h-12 min-w-0 flex-1 items-center rounded-full bg-white px-4 ring-1 ring-black/15 focus-within:ring-2 focus-within:ring-plum">
          <span className="sr-only">Your bid in dollars</span>
          <span className="text-[17px] font-semibold text-[#5c566b]" aria-hidden="true">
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
            aria-describedby="bid-help"
            className="w-full bg-transparent pl-1.5 text-[17px] font-semibold tabular-nums text-ink outline-none"
          />
        </label>
        <button
          type="submit"
          className="flex h-12 items-center gap-2 rounded-full bg-plum px-6 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
        >
          <Gavel className="size-4" aria-hidden="true" />
          Place bid
        </button>
      </form>
      <p id="bid-help" className={`mt-2 text-[13px] ${error ? "font-medium text-[#9f1c1c]" : "text-[#5c566b]"}`} aria-live="polite">
        {error || `Bid $${min} or more. The highest bid when the auction ends wins.`}
      </p>

      <h3 className="mt-5 text-[14px] font-semibold text-ink">
        {history.length} bid{history.length === 1 ? "" : "s"}
      </h3>
      {history.length ? (
        <ol className="mt-2 divide-y divide-black/[0.06] text-[14px]">
          {history.slice(0, 6).map((b, i) => (
            <li key={`${b.at}-${i}`} className="flex items-center gap-3 py-2">
              <span className={`flex-1 ${b.by === ME ? "font-semibold text-ink" : "text-[#3f3a4b]"}`}>{b.by === ME ? "You" : b.name}</span>
              <span className="text-[13px] text-[#5c566b]">{spanShort(now - b.at)} ago</span>
              <span className="w-14 text-right font-semibold tabular-nums text-ink">${b.amount}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-1 text-[14px] text-[#5c566b]">No bids yet. Be the first.</p>
      )}
    </div>
  );
}
