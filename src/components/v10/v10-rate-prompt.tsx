"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { shortDate } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";

import { useV10Base } from "./use-v10-base";
import { V10RateDialog } from "./v10-rate-dialog";
import { V10Stars } from "./v10-stars";
import { v } from "./v10-ui";

// After a sale, in the v10 look: "How was buying from Maya?" with Rate while the 14 days are open, then what you
// gave. Renders nothing for sales you weren't part of, or with no known buyer.
export function V10RatePrompt({ saleId }: { saleId: string }) {
  const base = useV10Base();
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
      <p role={thanks ? "status" : undefined} className="flex flex-wrap items-center gap-2 text-sm text-zinc-700">
        {thanks ? <Check className="size-4 text-(--w-free)" strokeWidth={2.5} aria-hidden="true" /> : null}
        <span>
          {thanks ? "Thanks! " : ""}You rated{" "}
          <Link href={`${base}/u/${mine.to}`} className="font-medium text-zinc-900 underline-offset-4 hover:underline">
            {other.name}
          </Link>
        </span>
        <V10Stars value={mine.stars} size={14} />
        <span className="sr-only">{mine.stars} out of 5</span>
      </p>
    );
  }

  const other = person(can!.otherId);
  const first = other.name.split(" ")[0];
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-zinc-900">How was {can!.otherRole === "seller" ? `buying from ${first}` : `selling to ${first}`}?</p>
        <p className="text-[13px] text-zinc-500">Rate by {shortDate(can!.deadline)}. It helps other students.</p>
      </div>
      <button type="button" onClick={() => setOpen(true)} className={`${v.btn} ${v.primary} ${v.sm}`}>
        Rate {first}
      </button>
      {open ? (
        <V10RateDialog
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
