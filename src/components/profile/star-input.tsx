"use client";

import { Star } from "lucide-react";
import { useState } from "react";

const words = ["", "Bad", "Not great", "Okay", "Good", "Great"];

// Pick 1 to 5 stars. A radio group, so arrow keys work; hover previews.
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Stars" className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer p-0.5" onMouseEnter={() => setHover(n)}>
            <input type="radio" name="stars" value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span className="sr-only">
              {n} star{n === 1 ? "" : "s"}, {words[n]}
            </span>
            <Star
              aria-hidden="true"
              strokeWidth={1.5}
              className={`size-9 rounded-md transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-plum ${n <= shown ? "fill-[#e8a317] text-[#e8a317]" : "fill-white text-[#c9c4bd]"}`}
            />
          </label>
        ))}
      </div>
      <span className="text-[14px] font-medium text-[#3f3a4b]" aria-hidden="true">
        {words[shown]}
      </span>
    </div>
  );
}
