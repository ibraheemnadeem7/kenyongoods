"use client";

import Link from "next/link";
import { Leaf } from "lucide-react";
import { v } from "./v10-ui";

// /v3 footer, after OLX's: a light row with the links, then a dark band with one line on how buying works (left) and
// the name and year (right), both in the same column (1152px, 1376px on wide windows) the top bar and the page use.
export function V10FooterBand({ base }: { base: string }) {
  return (
    <footer>
      <div className="border-t border-zinc-200 bg-[#f2f4f5] px-4 py-5 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-[1152px] min-[90rem]:max-w-[1376px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-1.5">
            <Leaf className="size-3.5 text-(--w-free)" aria-hidden="true" />
            <span className="font-medium text-zinc-700">Reuse before you toss.</span> Only for @kenyon.edu students
          </p>
          <p className="flex gap-4">
            <Link href={`${base}/impact`} className={`rounded-sm hover:text-zinc-900 ${v.focus}`}>
              Our impact
            </Link>
          </p>
        </div>
      </div>
      <div className="bg-[#1f1847] px-4 py-[18px] text-white">
        <div className="mx-auto flex max-w-[1152px] min-[90rem]:max-w-[1376px] flex-col gap-1.5 text-[13px] leading-5 md:flex-row md:items-center md:justify-between md:gap-6">
          <p>Meet on campus: KenyonGoods connects you with the seller. You check the item and pay in person.</p>
          <p className="shrink-0">
            <span className="font-bold">Kenyon&rsquo;s student marketplace.</span> &copy; {new Date().getFullYear()}{" "}
            KenyonGoods
          </p>
        </div>
      </div>
    </footer>
  );
}
