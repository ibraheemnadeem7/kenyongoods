"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

// A pop-up panel, after shadcn's Dialog: dark see-through backdrop, white card with a thin border, small corners and
// a close button at the top right. Escape, × or a click outside closes it.
export function V10Dialog({ label, onClose, children, width = "max-w-[440px]" }: { label: string; onClose: () => void; children: ReactNode; width?: string }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = scroll;
      back?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 motion-safe:animate-[km-fade_150ms_ease-out]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`relative max-h-[calc(100dvh-32px)] w-full overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-lg outline-none ${width}`}
      >
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-md text-zinc-500 outline-none hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-[3px] focus-visible:ring-zinc-400/50">
          <X className="size-4" aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}
