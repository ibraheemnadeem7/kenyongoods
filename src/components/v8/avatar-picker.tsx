"use client";

import Image from "next/image";

import { avatarChoices } from "@/lib/market/avatars";

// "Or pick an avatar" on Edit profile (2026-11-08): the 16 preset drawings (public/avatars) as round buttons in a
// grid; the picked one has a black ring. For people who'd rather not use a photo of themselves.
export function AvatarPicker({ value, onPick }: { value: string | null; onPick: (path: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Avatars" className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-8 sm:gap-3">
      {avatarChoices.map((a) => {
        const on = value === a.path;
        return (
          <button
            key={a.path}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={a.label}
            onClick={() => onPick(a.path)}
            className={`aspect-square overflow-hidden rounded-full outline-none ring-offset-2 transition-shadow focus-visible:ring-2 focus-visible:ring-km-ink ${
              on ? "ring-[3px] ring-km-ink" : "hover:ring-2 hover:ring-km-line"
            }`}
          >
            <Image src={a.path} alt="" width={64} height={64} unoptimized className="size-full" />
          </button>
        );
      })}
    </div>
  );
}
