"use client";

import { Link2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useV10Base } from "./use-v10-base";
import { V10ListingDetail } from "./v10-listing-detail";
import { v } from "./v10-ui";

// A listing as a pop-up in the v10 look (shadcn's Dialog): a white panel with a thin border and a soft shadow on a
// dim page, with "Copy link" and close in its top right corner. Esc, X or a click on the dim area closes it.
// It opens under the top bar, which stays in view and undimmed (2026-12-09); on /v3 it is 1024px wide like the page.
export function V10ListingModal({ id, onClose }: { id: string; onClose: () => void }) {
  const base = useV10Base();
  const [note, setNote] = useState("");
  const [top, setTop] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Start below the top bar if it's on screen (it scrolls away on /v3, and stays put on /v2).
    const bar = document.querySelector(".km-v10 header");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- measured once when the pop-up opens
    setTop(Math.max(0, Math.round(bar?.getBoundingClientRect().bottom ?? 0)));
  }, []);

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
      await navigator.clipboard.writeText(`${window.location.origin}${base}/listings/${id}`);
      setNote("Link copied");
    } catch {
      setNote("Couldn't copy the link");
    }
  };

  return (
    <div style={{ top }} className="fixed inset-x-0 bottom-0 z-50 overflow-y-auto bg-black/50" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="flex min-h-full items-start justify-center p-3 sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Listing"
          className={`relative w-full overflow-hidden rounded-xl border ${base === "" ? "max-w-[1152px] min-[90rem]:max-w-[1376px]" : "max-w-5xl"} border-zinc-200 bg-white shadow-lg outline-none`}
        >
          <div className="absolute right-3 top-3 z-10 flex gap-1">
            <button type="button" aria-label="Copy link to this listing" onClick={copy} className={`${v.btn} ${v.outline} size-8 bg-white/95`}>
              <Link2 aria-hidden="true" />
            </button>
            <button type="button" aria-label="Close" onClick={onClose} className={`${v.btn} ${v.outline} size-8 bg-white/95`}>
              <X aria-hidden="true" />
            </button>
          </div>
          <V10ListingDetail id={id} onBack={onClose} />
        </div>
      </div>
      {note ? (
        <p role="status" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {note}
        </p>
      ) : null}
    </div>
  );
}
