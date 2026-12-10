"use client";

import { ChevronDown, LogOut, Package, Pencil, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { Avatar } from "@/components/v8/avatar";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

import { w } from "./v9-ui";

// Your photo, first name and a chevron (Weee!'s "Name ⌄"). Opens Your profile, Your listings, Edit profile and
// Sign out. Signed out: a "Sign in" pill.
export function V9AccountChip({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { ready, person } = useProfiles();
  const preview = !email && process.env.NODE_ENV === "development";

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!email && !preview) {
    return (
      <Link href="/login" className={`inline-flex h-11 items-center rounded-full bg-(--w-brand) px-5 text-[16px] font-bold text-white hover:bg-(--w-brand-ink) ${w.focus}`}>
        Sign in
      </Link>
    );
  }

  const me = ready ? person(ME) : null;
  const name = me && me.name !== "You" ? me.name.split(" ")[0] : "You";
  const row = `flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[15px] font-medium text-(--w-ink) hover:bg-(--w-tile) ${w.focus}`;

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Your account"
        onClick={() => setOpen((o) => !o)}
        className={`flex h-11 items-center gap-2 rounded-full px-1 transition-colors sm:pl-1 sm:pr-2 hover:bg-(--w-tile) ${w.focus}`}
      >
        <span className="rounded-full ring-2 ring-(--w-promo)">
          <Avatar name={name} photo={me?.photo} size={34} />
        </span>
        <span className="hidden max-w-[120px] truncate text-[16px] font-bold sm:block">{name}</span>
        <ChevronDown className="hidden size-4 sm:block" aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-(--w-line) bg-white p-1.5 shadow-(--w-shadow)">
          <p className="truncate px-3 pb-2 pt-1 text-[13px] text-(--w-muted)">{email ?? "Not signed in (preview)"}</p>
          <Link role="menuitem" href="/u/me" className={row}>
            <UserRound className="size-5" aria-hidden="true" />
            Your profile
          </Link>
          <Link role="menuitem" href="/sell" className={row}>
            <Package className="size-5" aria-hidden="true" />
            Your listings
          </Link>
          <Link role="menuitem" href="/profile/edit" className={row}>
            <Pencil className="size-5" aria-hidden="true" />
            Edit profile
          </Link>
          {email && supabaseConfigured ? (
            <button
              type="button"
              role="menuitem"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await createClient().auth.signOut();
                router.push("/");
                router.refresh();
              }}
              className={`${row} mt-1 border-t border-(--w-line)`}
            >
              <LogOut className="size-5" aria-hidden="true" />
              {busy ? "Signing out…" : "Sign out"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
