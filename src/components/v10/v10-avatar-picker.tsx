"use client";

import Image from "next/image";

import { avatarChoices } from "@/lib/market/avatars";

// "Or pick an avatar" on Edit profile in the v10 look: the preset drawings as round buttons; the picked one has a
// purple ring.
export function V10AvatarPicker({ value, onPick }: { value: string | null; onPick: (path: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Avatars" className="mt-2 grid grid-cols-6 gap-2 sm:grid-cols-8">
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
            className={`aspect-square overflow-hidden rounded-full outline-none ring-offset-2 transition-shadow focus-visible:ring-[3px] focus-visible:ring-zinc-400/60 ${
              on ? "ring-2 ring-(--w-brand)" : "ring-1 ring-zinc-200 hover:ring-zinc-300"
            }`}
          >
            <Image src={a.path} alt="" width={64} height={64} unoptimized className="size-full" />
          </button>
        );
      })}
    </div>
  );
}
