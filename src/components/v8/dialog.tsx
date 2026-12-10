"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

// A pop-up panel over the scrim (docs/theme-spec-v8.md 5.13): white, 16px corners. Escape, × or a click outside
// closes it. Phones get a full-screen sheet. `width` is the panel's max width.
export function Dialog({
  label,
  onClose,
  children,
  width = "max-w-[480px]",
  title,
  actions,
  full = true,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  width?: string;
  title?: ReactNode; // shown centered in the top bar
  actions?: ReactNode; // top-right buttons (e.g. share)
  full?: boolean; // full-screen on phones
}) {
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
    <div
      className={`fixed inset-0 z-50 flex justify-center bg-km-scrim font-km text-km-ink motion-safe:animate-[km-fade_200ms_ease-out] ${full ? "items-stretch sm:items-center sm:p-6" : "items-center p-4 sm:p-6"}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`relative flex w-full flex-col overflow-y-auto bg-white outline-none ${width} ${full ? "max-h-full sm:max-h-[calc(100dvh-48px)] sm:rounded-km-panel" : "max-h-[calc(100dvh-32px)] rounded-km-panel"}`}
      >
        <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 bg-white px-3 sm:px-4">
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-11 items-center justify-center rounded-full outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink">
            <X className="size-6" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1 truncate text-center text-[16px] font-medium">{title}</div>
          <div className="flex min-w-11 justify-end">{actions}</div>
        </div>
        {children}
      </div>
    </div>
  );
}
