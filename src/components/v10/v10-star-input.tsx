"use client";

import { useState } from "react";

const words = ["", "Bad", "Not great", "Okay", "Good", "Great"];

// Pick 1 to 5 stars, amber. A radio group, so arrow keys work; hover previews.
export function V10StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Stars" className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer px-0.5" onMouseEnter={() => setHover(n)}>
            <input type="radio" name="stars" value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span className="sr-only">
              {n} star{n === 1 ? "" : "s"}, {words[n]}
            </span>
            <span aria-hidden="true" className={`block rounded-sm text-[28px] leading-none transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-zinc-400/50 ${n <= shown ? "text-amber-400" : "text-zinc-200"}`}>
              ★
            </span>
          </label>
        ))}
      </div>
      <span className="text-sm font-medium text-zinc-600" aria-hidden="true">
        {words[shown]}
      </span>
    </div>
  );
}
