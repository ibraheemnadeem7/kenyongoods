"use client";

import { useState } from "react";

import type { Buyer } from "@/components/market/market-context";

import { V10FieldGroup } from "./v10-field-group";
import { V10Option } from "./v10-option";
import { v } from "./v10-ui";

// "Who got it?" before Mark as sold or Mark given away, in the v10 look: the people who messaged you about it, or
// someone who didn't. Knowing the buyer is what lets the two of you rate each other.
export function V10SoldToPicker({ people, free, onPick, onCancel }: { people: Buyer[]; free: boolean; onPick: (buyer: Buyer | undefined) => void; onCancel: () => void }) {
  const [pick, setPick] = useState<string | null>(people.length === 1 ? people[0].id : null);
  const none = "__none__";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (pick) onPick(pick === none ? undefined : people.find((p) => p.id === pick));
      }}
      className="rounded-lg border border-zinc-200 p-4"
    >
      <V10FieldGroup title={free ? "Who picked it up?" : "Who bought it?"} sub="You'll both be able to rate each other for 14 days." cols={1}>
        {[...people, { id: none, name: "Someone who didn't message me here" }].map((p) => (
          <V10Option key={p.id} name="sold-to" title={p.name} on={pick === p.id} onChange={() => setPick(p.id)} />
        ))}
      </V10FieldGroup>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" disabled={!pick} className={`${v.btn} ${v.primary} ${v.md}`}>
          {free ? "Mark as given away" : "Mark as sold"}
        </button>
        <button type="button" onClick={onCancel} className={`${v.btn} ${v.outline} ${v.md}`}>
          Cancel
        </button>
      </div>
    </form>
  );
}
