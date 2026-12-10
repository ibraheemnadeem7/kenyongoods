"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Stars } from "./stars";
import { shortDate } from "./people";
import { useProfiles } from "./profile-store";
import { RateDialog } from "./rate-dialog";

// After a sale: "How was buying from Maya?" with a Rate button while the 14 days are open, then what you gave.
// Renders nothing for sales you weren't part of, or with no known buyer.
export function RatePrompt({ saleId, className = "" }: { saleId: string; className?: string }) {
  const { ready, sales, toRate, myRating, person } = useProfiles();
  const [open, setOpen] = useState(false);
  const [thanks, setThanks] = useState(false);
  if (!ready) return null;

  const sale = sales.find((s) => s.id === saleId);
  const can = toRate(saleId);
  const mine = myRating(saleId);
  if (!sale || (!can && !mine)) return null;

  if (mine) {
    const other = person(mine.to);
    return (
      <div role={thanks ? "status" : undefined} className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-[#f7f6f4] px-4 py-3 text-[14px] text-[#3f3a4b] ${className}`}>
        {thanks ? <Check className="size-4 text-[#14653a]" strokeWidth={2.5} aria-hidden="true" /> : null}
        <span>
          {thanks ? "Thanks! " : ""}You rated{" "}
          <Link href={`/u/${mine.to}`} className="font-semibold text-ink underline-offset-4 hover:underline">
            {other.name}
          </Link>
        </span>
        <Stars value={mine.stars} />
        <span className="sr-only">{mine.stars} out of 5</span>
      </div>
    );
  }

  const other = person(can!.otherId);
  const first = other.name.split(" ")[0];
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-2xl bg-[#f4efff] px-4 py-3 ${className}`}>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-ink">How was {can!.otherRole === "seller" ? `buying from ${first}` : `selling to ${first}`}?</p>
        <p className="text-[13px] text-[#5c566b]">Rate by {shortDate(can!.deadline)}. It helps other students.</p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 shrink-0 items-center rounded-full bg-plum px-5 text-[14px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
      >
        Rate {first}
      </button>
      {open ? (
        <RateDialog
          open={can!}
          onClose={(saved) => {
            setOpen(false);
            if (saved) setThanks(true);
          }}
        />
      ) : null}
    </div>
  );
}
