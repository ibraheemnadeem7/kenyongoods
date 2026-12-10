"use client";

import { useEffect, useRef, type ReactNode } from "react";

// A dropdown panel under its trigger (docs/theme-spec-v8.md 5.4): white, 16px corners, menu shadow.
// Closes on Escape or a click outside. `align` picks which edge it lines up with.
export function Popover({
  open,
  onClose,
  trigger,
  children,
  align = "left",
  width = "w-72",
  label,
}: {
  open: boolean;
  onClose: () => void;
  trigger: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  width?: string;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open, onClose]);

  return (
    <div ref={box} className="relative shrink-0">
      {trigger}
      {open ? (
        <div
          role="dialog"
          aria-label={label}
          className={`absolute top-full z-40 mt-2 max-h-[70vh] overflow-y-auto rounded-km-panel bg-white p-2 shadow-km-menu ${width} max-w-[calc(100vw-32px)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
