import { Leaf } from "lucide-react";

// The KenyonGoods.com wordmark as plain content (no link of its own), for the /v3 top bar's first tab, at the size
// OLX's logo has there (made bigger on 2026-12-09: a 32px leaf and 19px text): the green leaf mark, "Kenyon" in purple over "Goods" in green with a
// smaller ".com", like v9-wordmark.tsx. Sizes in px so it stays the same whatever the page's text size.
export function V10Wordmark() {
  return (
    <span className="inline-flex shrink-0 items-center gap-[7px] leading-none text-(--w-brand)">
      <span aria-hidden="true" className="flex size-[32px] shrink-0 -rotate-12 items-center justify-center rounded-full bg-(--w-free) text-white">
        <Leaf className="size-[18px]" strokeWidth={2.5} />
      </span>
      <span aria-hidden="true" className="flex flex-col">
        <span className="text-[19px] font-bold tracking-[-0.04em]">Kenyon</span>
        <span className="-mt-[2px] text-[19px] font-bold tracking-[-0.04em]">
          <span className="text-(--w-free)">Goods</span>
          <span className="text-[0.7em] tracking-[-0.02em]">.com</span>
        </span>
      </span>
    </span>
  );
}
