"use client";

import { Ban } from "lucide-react";
import { useState } from "react";

import { useProfiles } from "@/components/profile/profile-store";

import { v } from "./v10-ui";

// Block, after a second click that says what it does, in the v10 look. Blocked: Unblock instead. `quiet`: a small
// grey text button ("Block Grace") for the bottom of a profile.
export function V10BlockButton({ id, name, quiet = false }: { id: string; name: string; quiet?: boolean }) {
  const { isBlocked, block, unblock } = useProfiles();
  const [asking, setAsking] = useState(false);
  const first = name.split(" ")[0];

  if (isBlocked(id)) {
    return (
      <button type="button" onClick={() => unblock(id)} className={`${v.btn} ${v.outline} ${v.sm}`}>
        Unblock {first}
      </button>
    );
  }
  if (asking) {
    return (
      <div className="w-full rounded-lg border border-zinc-200 p-4">
        <p className="text-sm text-zinc-700">Block {first}? You won&rsquo;t see their listings, and you can&rsquo;t message each other. They aren&rsquo;t told.</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              block(id);
              setAsking(false);
            }}
            className={`${v.btn} ${v.sm} bg-red-600 text-white shadow-xs hover:bg-red-700`}
          >
            Block
          </button>
          <button type="button" onClick={() => setAsking(false)} className={`${v.btn} ${v.outline} ${v.sm}`}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
  if (quiet) {
    return (
      <button type="button" onClick={() => setAsking(true)} className={`rounded-sm text-[13px] text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline ${v.focus}`}>
        Block {first}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => setAsking(true)} className={`${v.btn} ${v.outline} ${v.sm}`}>
      <Ban aria-hidden="true" />
      Block
    </button>
  );
}
