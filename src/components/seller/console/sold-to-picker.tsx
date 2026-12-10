"use client";

import { useState } from "react";

import type { Buyer } from "../../market/market-store";

// "Who got it?" before marking a listing sold (or a free item given away): the people who messaged you about it,
// or someone not on the market. Knowing the buyer is what lets the two of you rate each other.
export function SoldToPicker({ people, free, onPick, onCancel }: { people: Buyer[]; free: boolean; onPick: (buyer: Buyer | undefined) => void; onCancel: () => void }) {
  const [pick, setPick] = useState<string | null>(people.length === 1 ? people[0].id : null);
  const none = "__none__";
  return (
    <form
      className="w-full rounded-2xl bg-[#f7f6f4] p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (pick) onPick(pick === none ? undefined : people.find((p) => p.id === pick));
      }}
    >
      <fieldset>
        <legend className="text-[15px] font-semibold text-ink">{free ? "Who picked it up?" : "Who bought it?"}</legend>
        <p className="text-[13px] text-[#5c566b]">You&rsquo;ll both be able to rate each other for 14 days.</p>
        <div className="mt-2 space-y-0.5">
          {[...people, { id: none, name: "" }].map((n) => (
            <label key={n.id} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-ink">
              <input type="radio" name="sold-to" checked={pick === n.id} onChange={() => setPick(n.id)} className="size-4 accent-[#6d28d9]" />
              {n.id === none ? <span className="text-[#3f3a4b]">Someone who didn&rsquo;t message me here</span> : n.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-2 flex gap-2">
        <button
          type="submit"
          disabled={!pick}
          className="flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-semibold text-white outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#b9b5bf]"
        >
          {free ? "Mark as given away" : "Mark as sold"}
        </button>
        <button type="button" onClick={onCancel} className="flex h-11 items-center rounded-full px-3 text-[14px] text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
          Cancel
        </button>
      </div>
    </form>
  );
}
