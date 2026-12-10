"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

// Design v1 Remove: a quiet text button, then "Remove for good" in red and Keep. Two taps, no browser pop-up.
export function V1RemoveButton({ title, onRemove }: { title: string; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  const base = "flex h-12 items-center justify-center gap-2 rounded-[4px] px-4 text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]";
  if (asking) {
    return (
      <span className="flex gap-2">
        <button type="button" onClick={onRemove} className={`${base} bg-[#b42318] text-white hover:bg-[#912018]`}>
          Remove for good
        </button>
        <button type="button" onClick={() => setAsking(false)} className={`${base} text-[#444444] hover:text-[#111111]`}>
          Keep
        </button>
      </span>
    );
  }
  return (
    <button type="button" aria-label={`Remove ${title}`} onClick={() => setAsking(true)} className={`${base} text-[#707070] hover:text-[#b42318]`}>
      <Trash2 className="size-4" aria-hidden="true" />
      Remove
    </button>
  );
}
