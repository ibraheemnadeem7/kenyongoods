"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { shortDate } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";

import { RateDialog } from "./rate-dialog";
import { Stars } from "./stars";
import { ui } from "./ui";

// After a sale (docs/feature-inventory.md 4.10): "How was buying from Maya?" with Rate while the 14 days are open,
// then what you gave. Renders nothing for sales you weren't part of, or with no known buyer.
export function RatePrompt({ saleId }: { saleId: string }) {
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
      <p role={thanks ? "status" : undefined} className="flex flex-wrap items-center gap-2 text-[16px]">
        {thanks ? <Check className="size-5 text-km-green" strokeWidth={2.5} aria-hidden="true" /> : null}
        <span>
          {thanks ? "Thanks! " : ""}You rated{" "}
          <Link href={`/u/${mine.to}`} className={ui.textLink}>
            {other.name}
          </Link>
        </span>
        <Stars value={mine.stars} size={16} />
        <span className="sr-only">{mine.stars} out of 5</span>
      </p>
    );
  }

  const other = person(can!.otherId);
  const first = other.name.split(" ")[0];
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-km-panel bg-km-promo p-5">
      <div className="min-w-0 flex-1">
        <p className="font-km-display text-[18px] font-bold">How was {can!.otherRole === "seller" ? `buying from ${first}` : `selling to ${first}`}?</p>
        <p className="text-[14px] text-km-text-2">Rate by {shortDate(can!.deadline)}. It helps other students.</p>
      </div>
      <button type="button" onClick={() => setOpen(true)} className={ui.primaryPill}>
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
