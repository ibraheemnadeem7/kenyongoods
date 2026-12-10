"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { clearOuts } from "@/lib/market/impact";

import { useV10Base } from "./use-v10-base";
import { V10Option } from "./v10-option";
import { v } from "./v10-ui";

// "Join the clear-out" on the impact page, in the v10 look: pick how much you're clearing out, see roughly how many
// pounds that keeps out of the dumpster, then start a listing.
export function V10ClearOut() {
  const base = useV10Base();
  const [pick, setPick] = useState<(typeof clearOuts)[number]["key"]>("box");
  const picked = clearOuts.find((c) => c.key === pick)!;

  return (
    <section aria-labelledby="v10-clear-out" className={`${v.card} p-5`}>
      <h2 id="v10-clear-out" className="text-base font-semibold text-zinc-900">
        Join the clear-out
      </h2>
      <p className="mt-1 text-sm text-zinc-500">What are you clearing out this move-out?</p>

      <fieldset className="mt-4">
        <legend className="sr-only">How much</legend>
        <div className="grid grid-cols-2 gap-2">
          {clearOuts.map((c) => (
            <V10Option key={c.key} name="clear-out" title={c.label} on={c.key === pick} onChange={() => setPick(c.key)} />
          ))}
        </div>
      </fieldset>

      <p className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-center text-sm text-zinc-700" aria-live="polite">
        That&rsquo;s about <strong className="font-semibold text-green-700">{picked.pounds} lb</strong> kept out of the dumpster.
      </p>

      <Link href={`${base}/sell/new`} className={`${v.btn} ${v.primary} ${v.md} mt-4 w-full`}>
        Start listing
        <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
}
