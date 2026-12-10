"use client";

import { LogOut, Pencil, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

import { Avatar } from "./avatar";
import { Popover } from "./popover";

// Your photo (or initial) in the header. Opens: your email, Your profile, Edit profile, Sign out.
// Signed out: a black "Sign in" pill instead (docs/feature-inventory.md section 3).
export function AccountMenu({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { ready, person } = useProfiles();
  const me = ready ? person(ME) : null;
  const preview = !email && process.env.NODE_ENV === "development";

  if (!email && !preview) {
    return (
      <Link
        href="/login"
        className="flex h-10 shrink-0 items-center rounded-full bg-km-button px-4 text-[16px] font-medium text-white outline-none transition-colors hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
      >
        Sign in
      </Link>
    );
  }

  const name = me && me.name !== "You" ? me.name : (email ?? "");
  const row =
    "flex h-11 w-full items-center gap-3 rounded-km-input px-3 text-left text-[16px] text-km-ink outline-none hover:bg-km-fill focus-visible:bg-km-fill";

  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      align="right"
      width="w-64"
      label="Your account"
      trigger={
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Your account"
          onClick={() => setOpen((o) => !o)}
          className="flex rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
        >
          <Avatar name={name} photo={me?.photo} size={36} />
        </button>
      }
    >
      <p className="truncate px-3 pb-2 pt-1 text-[14px] text-km-text-3">{email ?? "Not signed in (preview)"}</p>
      <Link href="/u/me" onClick={() => setOpen(false)} className={row}>
        <UserRound className="size-5" aria-hidden="true" />
        Your profile
      </Link>
      <Link href="/profile/edit" onClick={() => setOpen(false)} className={row}>
        <Pencil className="size-5" aria-hidden="true" />
        Edit profile
      </Link>
      {email && supabaseConfigured ? (
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await createClient().auth.signOut();
            router.push("/");
            router.refresh();
          }}
          className={`${row} mt-1 border-t border-km-line`}
        >
          <LogOut className="size-5" aria-hidden="true" />
          {busy ? "Signing out…" : "Sign out"}
        </button>
      ) : null}
    </Popover>
  );
}
