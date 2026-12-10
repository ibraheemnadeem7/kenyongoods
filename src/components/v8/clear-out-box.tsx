"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { clearOuts } from "@/lib/market/impact";

// "What are you clearing out?" on the impact page, like #TeamTrees' "Join" box: pick a size, see roughly how many
// pounds that keeps out of the dumpster, then start a listing. Impact page colors and font (Montserrat).
export function ClearOutBox() {
  const [pick, setPick] = useState<(typeof clearOuts)[number]["key"]>("box");
  const picked = clearOuts.find((c) => c.key === pick)!;

  return (
    <section aria-labelledby="clear-out" className="rounded-[20px] bg-white p-6 shadow-[0_12px_40px_rgba(31,53,87,0.18)] sm:p-8">
      <h2 id="clear-out" className="text-[24px] font-black uppercase leading-7 tracking-[0.01em] text-impact-navy">
        Join the clear-out
      </h2>
      <p className="mt-2 text-[16px] font-medium text-km-text-2">What are you clearing out this move-out?</p>

      <div role="radiogroup" aria-label="How much" className="mt-5 grid grid-cols-2 gap-2.5">
        {clearOuts.map((c) => {
          const on = c.key === pick;
          return (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setPick(c.key)}
              className={`h-12 rounded-full border-2 px-3 text-[15px] font-bold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-impact-navy ${
                on ? "border-impact-orange bg-impact-orange text-white" : "border-[#d8dee8] bg-white text-impact-navy hover:border-impact-orange"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-center text-[16px] font-medium text-km-text-2" aria-live="polite">
        That&rsquo;s about <strong className="font-black text-impact-leaf">{picked.pounds} lb</strong> kept out of the dumpster.
      </p>

      <Link
        href="/sell/new"
        className="mt-5 flex h-14 items-center justify-center gap-2 rounded-full bg-impact-orange text-[18px] font-black text-white outline-none transition-colors hover:bg-impact-orange-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-impact-navy"
      >
        Start listing
        <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </section>
  );
}
