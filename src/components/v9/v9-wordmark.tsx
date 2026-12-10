"use client";

import { Leaf } from "lucide-react";
import Link from "next/link";

// "KenyonGoods.com" (the app's name since 2026-11-30) set bold and tight, the way Weee! sets its logo at the top of
// the sidebar: a green leaf mark, then "Kenyon" in Kenyon purple on top, "Goods" in green with a smaller ".com" under it.
// Phones get it a little smaller (22px) so it fits on one row with the account and Messages buttons.
// `onHome` (the buying page): the address is already /, so the click resets the filters in place instead.
export function V9Wordmark({ href = "/", onHome }: { href?: string; onHome?: () => void }) {
  return (
    <Link
      href={href}
      aria-label="KenyonGoods.com, home"
      onClick={(e) => {
        if (!onHome || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        onHome();
      }}
      className="inline-flex shrink-0 items-center gap-2 rounded-md leading-none text-(--w-brand) outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--w-cta)"
    >
      <span aria-hidden="true" className="flex size-9 shrink-0 sm:size-10 -rotate-12 items-center justify-center rounded-full bg-(--w-free) text-white">
        <Leaf className="size-5 sm:size-[22px]" strokeWidth={2.25} />
      </span>
      <span className="flex flex-col">
        <span className="text-[22px] font-bold tracking-[-0.04em] sm:text-[26px]">Kenyon</span>
        <span className="-mt-0.5 text-[22px] font-bold tracking-[-0.04em] sm:text-[26px]">
          <span className="text-(--w-free)">Goods</span>
          <span className="text-[0.7em] tracking-[-0.02em]">.com</span>
        </span>
      </span>
    </Link>
  );
}
