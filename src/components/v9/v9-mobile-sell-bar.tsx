"use client";

import { Package, Plus } from "lucide-react";
import Link from "next/link";

import { w } from "./v9-ui";

const pill = "inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-[16px] font-semibold transition-colors";

// Phones and tablets (below 1024px, where there's no sidebar): two pills fixed to the bottom of every buying page,
// above the iPhone home bar. "Your listings" (outlined, opens /sell) and "Create a listing" (purple, opens
// /sell/new), the same pair the desktop sidebar has. Pop-ups (z-50) and the sign-in gate cover them.
export function V9MobileSellBar() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 lg:hidden">
      <div className="pointer-events-auto flex w-full max-w-[480px] gap-2">
        <Link
          href="/sell"
          className={`${pill} border-2 border-(--w-brand) bg-white text-(--w-brand) shadow-[0_6px_20px_rgba(35,31,32,0.15)] hover:bg-(--w-tint) ${w.focus}`}
        >
          <Package className="size-5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
          Your listings
        </Link>
        <Link
          href="/sell/new"
          className={`${pill} bg-(--w-brand) text-white shadow-[0_6px_20px_rgba(67,44,145,0.35)] hover:bg-(--w-brand-ink) ${w.focus}`}
        >
          <Plus className="size-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          Create a listing
        </Link>
      </div>
    </div>
  );
}
