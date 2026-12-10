"use client";

import { Ban } from "lucide-react";
import { useState } from "react";

import { useProfiles } from "@/components/profile/profile-store";

import { ui } from "./ui";

// Block, after a second tap that says what it does (docs/feature-inventory.md 4.9). Blocked: Unblock instead.
// `quiet`: a small gray text link ("Block Grace") instead of a pill, for the bottom of a profile.
export function BlockButton({ id, name, quiet = false }: { id: string; name: string; quiet?: boolean }) {
  const { isBlocked, block, unblock } = useProfiles();
  const [asking, setAsking] = useState(false);
  const first = name.split(" ")[0];

  if (isBlocked(id)) {
    return (
      <button type="button" onClick={() => unblock(id)} className={ui.secondaryPill}>
        Unblock {first}
      </button>
    );
  }
  if (asking) {
    return (
      <div className="w-full rounded-km-panel border border-km-line p-4">
        <p className="text-[16px]">Block {first}? You won&rsquo;t see their listings, and you can&rsquo;t message each other. They aren&rsquo;t told.</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              block(id);
              setAsking(false);
            }}
            className={ui.destructivePill}
          >
            Block
          </button>
          <button type="button" onClick={() => setAsking(false)} className={ui.secondaryPill}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
  if (quiet) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="text-[14px] text-km-text-3 underline-offset-4 outline-none hover:text-km-ink hover:underline focus-visible:outline-2 focus-visible:outline-km-ink">
        Block {first}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => setAsking(true)} className={ui.secondaryPill}>
      <Ban className="size-4" aria-hidden="true" />
      Block
    </button>
  );
}
