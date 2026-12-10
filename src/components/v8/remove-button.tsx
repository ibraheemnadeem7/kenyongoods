"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { ui } from "./ui";

// Two taps to remove (docs/feature-inventory.md 4.6): the bin, then a red "Remove" with "Keep". No browser pop-up.
export function RemoveButton({ title, onRemove }: { title: string; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  if (asking) {
    return (
      <span className="flex gap-2">
        <button type="button" onClick={onRemove} className={ui.destructivePill}>
          Remove
        </button>
        <button type="button" onClick={() => setAsking(false)} className={ui.secondaryPill}>
          Keep
        </button>
      </span>
    );
  }
  return (
    <button type="button" aria-label={`Remove ${title}`} onClick={() => setAsking(true)} className={ui.iconCircle}>
      <Trash2 className="size-5" aria-hidden="true" />
    </button>
  );
}
