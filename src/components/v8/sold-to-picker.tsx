"use client";

import { useState } from "react";

import type { Buyer } from "@/components/market/market-context";

import { FormGroup } from "./form-group";
import { OptionRow } from "./option-row";
import { ui } from "./ui";

// "Who got it?" before Mark as sold or Mark given away (docs/feature-inventory.md 4.6): the people who messaged you
// about it, or someone who didn't. Knowing the buyer is what lets the two of you rate each other.
export function SoldToPicker({ people, free, onPick, onCancel }: { people: Buyer[]; free: boolean; onPick: (buyer: Buyer | undefined) => void; onCancel: () => void }) {
  const [pick, setPick] = useState<string | null>(people.length === 1 ? people[0].id : null);
  const none = "__none__";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (pick) onPick(pick === none ? undefined : people.find((p) => p.id === pick));
      }}
      className="rounded-km-panel border border-km-line p-5"
    >
      <FormGroup title={free ? "Who picked it up?" : "Who bought it?"} sub="You'll both be able to rate each other for 14 days.">
        {[...people, { id: none, name: "Someone who didn't message me here" }].map((p) => (
          <OptionRow key={p.id} name="sold-to" title={p.name} on={pick === p.id} onChange={() => setPick(p.id)} />
        ))}
      </FormGroup>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" disabled={!pick} className={ui.primaryPill}>
          {free ? "Mark as given away" : "Mark as sold"}
        </button>
        <button type="button" onClick={onCancel} className={ui.secondaryPill}>
          Cancel
        </button>
      </div>
    </form>
  );
}
