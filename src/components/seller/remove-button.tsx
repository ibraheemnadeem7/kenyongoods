"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

// Two taps to remove: the bin, then "Remove". No browser pop-up.
export function RemoveButton({ title, onRemove }: { title: string; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  if (asking) {
    return (
      <span className="flex items-center gap-1">
        <button type="button" onClick={onRemove} className="flex h-10 items-center rounded-full bg-[#9f1c1c] px-4 text-[14px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2">
          Remove
        </button>
        <button type="button" onClick={() => setAsking(false)} className="flex h-10 items-center rounded-full px-3 text-[14px] text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
          Keep
        </button>
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Remove ${title}`}
      onClick={() => setAsking(true)}
      className="flex size-10 items-center justify-center rounded-full text-[#5c566b] outline-none transition-colors hover:bg-[#f3f1ee] hover:text-ink focus-visible:ring-2 focus-visible:ring-plum"
    >
      <Trash2 className="size-[18px]" aria-hidden="true" />
    </button>
  );
}
