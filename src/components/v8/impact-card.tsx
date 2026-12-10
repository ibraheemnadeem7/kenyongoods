"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { useImpact } from "@/components/market/use-impact";

// A preview of the impact page on the buying page, right of Dorm stuff / Books / Free (2026-11-07): a wide banner
// that fills the rest of the row and reaches down to the bottom of the filter chips, with the campus illustration behind a navy fade, the pounds kept out of the
// dumpster in the impact font, and an orange "See our impact" pill. The whole card opens /impact. On phones it
// sits on its own line under the sections.
export function ImpactCard() {
  const { impact } = useImpact();
  return (
    <Link
      href="/impact"
      className="group relative flex h-[112px] min-w-0 items-center overflow-hidden rounded-km-panel bg-impact-navy bg-[url(/impact/hero-wide.webp)] bg-cover bg-bottom font-impact text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:h-[128px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[152px] lg:self-start"
    >
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-impact-navy via-impact-navy/70 to-impact-navy/0" />
      <span className="relative flex-1 pl-5 sm:pl-8">
        <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-white/80 sm:text-[12px]">#KeepItAtKenyon</span>
        <span className="mt-1 block text-[32px] font-black leading-9 tabular-nums sm:text-[40px] sm:leading-[44px]">
          {impact ? `${impact.pounds.toLocaleString("en-US")} lb` : " "}
        </span>
        <span className="block text-[12px] font-bold uppercase tracking-[0.06em] sm:text-[14px]">kept out of the dumpster</span>
      </span>
      <span className="relative mr-4 flex size-11 shrink-0 items-center justify-center rounded-full bg-impact-orange shadow-[0_4px_14px_rgba(220,88,42,0.45)] transition-colors group-hover:bg-impact-orange-dark sm:mr-8 sm:h-12 sm:w-auto sm:gap-2 sm:px-6 sm:text-[16px] sm:font-black">
        <span className="sr-only sm:not-sr-only">See our impact</span>
        <ArrowRight className="size-5" aria-hidden="true" />
      </span>
    </Link>
  );
}
