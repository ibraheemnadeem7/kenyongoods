"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { clearOuts } from "@/lib/market/impact";

import { w } from "./v9-ui";

// "Join the clear-out" on the impact page: pick how much you're clearing out, see roughly how many pounds that
// keeps out of the dumpster, then start a listing. A white v9 card with chips and the one big purple button.
export function V9ClearOut() {
  const [pick, setPick] = useState<(typeof clearOuts)[number]["key"]>("box");
  const picked = clearOuts.find((c) => c.key === pick)!;

  return (
    <section aria-labelledby="clear-out" className="rounded-3xl border border-(--w-line) bg-white p-6 sm:p-7">
      <h2 id="clear-out" className={w.h2}>
        Join the clear-out
      </h2>
      <p className="mt-1 text-[15px] text-(--w-muted)">What are you clearing out this move-out?</p>

      <div role="radiogroup" aria-label="How much" className="mt-5 grid grid-cols-2 gap-2">
        {clearOuts.map((c) => {
          const on = c.key === pick;
          return (
            <button key={c.key} type="button" role="radio" aria-checked={on} onClick={() => setPick(c.key)} className={`${w.chip} h-11 justify-center ${on ? w.chipOn : w.chipOff}`}>
              {c.label}
            </button>
          );
        })}
      </div>

      <p className="mt-5 rounded-2xl bg-(--w-free-tint) px-4 py-3 text-center text-[15px] text-(--w-ink-2)" aria-live="polite">
        That&rsquo;s about <strong className="font-semibold text-(--w-free)">{picked.pounds} lb</strong> kept out of the dumpster.
      </p>

      <Link href="/sell/new" className={`mt-5 ${w.cta}`}>
        Start listing
        <ArrowRight className="size-5" aria-hidden="true" />
      </Link>
    </section>
  );
}
