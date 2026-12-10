"use client";

import { ArrowLeft, Link2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { V9ListingDetail } from "./v9-listing-detail";
import { w } from "./v9-ui";

// A listing as a pop-up over the page it was opened from, like Weee!'s product pop-up: a white panel on a dim page,
// with round buttons floating outside it (back on the left, close and copy link on the right). Esc, back, X or a
// click on the dim area closes it.
export function V9ListingModal({ id, onClose }: { id: string; onClose: () => void }) {
  const [note, setNote] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(""), 2500);
    return () => window.clearTimeout(t);
  }, [note]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/listings/${id}`);
      setNote("Copied the link to this listing");
    } catch {
      setNote("Couldn't copy the link");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[rgb(35_31_32/0.45)]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="relative mx-auto min-h-full max-w-[1200px] px-3 py-4 sm:px-20 sm:py-8" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <button type="button" aria-label="Back" onClick={onClose} className={`absolute left-4 top-10 hidden sm:flex ${w.floatCircle} size-12`}>
          <ArrowLeft className="size-6" aria-hidden="true" />
        </button>
        <div className="absolute right-4 top-10 hidden flex-col gap-3 sm:flex">
          <button type="button" aria-label="Close" onClick={onClose} className={`${w.floatCircle} size-12`}>
            <X className="size-6" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Copy link to this listing" onClick={copy} className={`${w.floatCircle} size-12`}>
            <Link2 className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Listing"
          className="relative overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_rgba(35,31,32,0.25)] outline-none"
        >
          <button type="button" aria-label="Close" onClick={onClose} className={`absolute right-3 top-3 z-10 sm:hidden ${w.floatCircle}`}>
            <X className="size-5" aria-hidden="true" />
          </button>
          <V9ListingDetail id={id} onBack={onClose} />
        </div>
      </div>
      {note ? (
        <p role="status" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-(--w-ink) px-5 py-3 text-[15px] font-semibold text-white shadow-(--w-shadow)">
          {note}
        </p>
      ) : null}
    </div>
  );
}
