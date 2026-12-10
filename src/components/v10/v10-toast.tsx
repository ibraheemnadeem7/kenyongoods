"use client";

import { CircleCheck, X } from "lucide-react";
import { useEffect } from "react";

// A small notice at the bottom right, after shadcn's Sonner toasts: white card, thin border, soft shadow. Hides
// itself after 5 seconds.
export function V10Toast({ text, onClose }: { text: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [text, onClose]);
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6">
      <div className="flex w-full max-w-[360px] items-center gap-2.5 rounded-lg border border-zinc-200 bg-white py-2.5 pl-3.5 pr-2 text-sm text-zinc-900 shadow-lg motion-safe:animate-[km-fade_200ms_ease-out]">
        <CircleCheck className="size-4 shrink-0 text-(--w-free)" aria-hidden="true" />
        <span className="min-w-0 flex-1">{text}</span>
        <button type="button" aria-label="Dismiss" onClick={onClose} className="flex size-7 shrink-0 items-center justify-center rounded-md text-zinc-500 outline-none hover:bg-zinc-100 focus-visible:ring-[3px] focus-visible:ring-zinc-400/50">
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
