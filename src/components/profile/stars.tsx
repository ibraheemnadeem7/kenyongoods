import { Star } from "lucide-react";

// Five stars, filled up to `value` (halves round to the nearest whole star). Decorative: pair it with the number.
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-px">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} style={{ width: size, height: size }} className={i <= full ? "fill-[#e8a317] text-[#e8a317]" : "fill-[#e6e3de] text-[#e6e3de]"} strokeWidth={1.5} />
      ))}
    </span>
  );
}
