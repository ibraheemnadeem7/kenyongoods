"use client";

import { Ban } from "lucide-react";
import { useState } from "react";

import { useProfiles } from "./profile-store";

// Block, after a second tap that says what it does. Blocked: an Unblock button instead.
export function BlockButton({ id, name }: { id: string; name: string }) {
  const { isBlocked, block, unblock } = useProfiles();
  const [asking, setAsking] = useState(false);
  const first = name.split(" ")[0];
  const ghost =
    "flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum";

  if (isBlocked(id)) {
    return (
      <button type="button" onClick={() => unblock(id)} className={ghost}>
        Unblock {first}
      </button>
    );
  }
  if (asking) {
    return (
      <div className="w-full rounded-2xl bg-[#f7f6f4] p-3.5">
        <p className="text-[14px] text-ink">
          Block {first}? You won&rsquo;t see their listings, and you can&rsquo;t message each other. They aren&rsquo;t told.
        </p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => {
              block(id);
              setAsking(false);
            }}
            className="flex h-10 items-center rounded-full bg-[#9f1c1c] px-4 text-[14px] font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
          >
            Block
          </button>
          <button type="button" onClick={() => setAsking(false)} className="flex h-10 items-center rounded-full px-3 text-[14px] text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
            Cancel
          </button>
        </div>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setAsking(true)} className={ghost}>
      <Ban className="size-4" aria-hidden="true" />
      Block
    </button>
  );
}
