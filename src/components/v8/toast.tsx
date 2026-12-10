"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

// A black bar at the bottom center (docs/theme-spec-v8.md 5.19). Hides itself after 5 seconds.
export function Toast({ text, onClose }: { text: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [text, onClose]);
  return (
    <div role="status" className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div className="flex min-h-12 max-w-[560px] items-center gap-3 rounded-km-input bg-km-button py-2 pl-4 pr-2 text-[16px] text-white shadow-km-menu motion-safe:animate-[km-fade_200ms_ease-out]">
        <span className="min-w-0 flex-1">{text}</span>
        <button type="button" aria-label="Dismiss" onClick={onClose} className="flex size-9 shrink-0 items-center justify-center rounded-full outline-none hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
