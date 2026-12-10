"use client";

import { useState } from "react";

import type { Buyer } from "../../market/market-store";
import { v1Primary } from "../v1-ui";

// Design v1 "Who bought it?" (same rules as SoldToPicker): the people who messaged you about the listing, or
// someone not on the market, picked from square rows; then Mark as sold. Knowing the buyer lets you rate each other.
export function V1SoldToPicker({ people, free, onPick, onCancel }: { people: Buyer[]; free: boolean; onPick: (buyer: Buyer | undefined) => void; onCancel: () => void }) {
  const [pick, setPick] = useState<string | null>(people.length === 1 ? people[0].id : null);
  const none = "__none__";
  return (
    <form
      className="rounded-xl border border-[#e6e6e6] p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (pick) onPick(pick === none ? undefined : people.find((p) => p.id === pick));
      }}
    >
      <fieldset>
        <legend className="text-[16px] font-bold">{free ? "Who picked it up?" : "Who bought it?"}</legend>
        <p className="text-[13px] text-[#707070]">You&rsquo;ll both be able to rate each other for 14 days.</p>
        <div className="mt-3 space-y-2">
          {[...people, { id: none, name: "" }].map((n) => (
            <label
              key={n.id}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[4px] border px-3.5 text-[15px] ${pick === n.id ? "border-[#111111] font-semibold" : "border-[#d4d4d4] hover:border-[#111111]"}`}
            >
              <input type="radio" name="sold-to" checked={pick === n.id} onChange={() => setPick(n.id)} className="size-4 accent-[#111111]" />
              {n.id === none ? "Someone who didn’t message me here" : n.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={!pick} className={`${v1Primary} flex-1`}>
          {free ? "Mark as given away" : "Mark as sold"}
        </button>
        <button type="button" onClick={onCancel} className="h-12 rounded-[4px] px-4 text-[15px] font-semibold text-[#444444] outline-none hover:text-[#111111] focus-visible:ring-2 focus-visible:ring-[#6D28D9]">
          Cancel
        </button>
      </div>
    </form>
  );
}
