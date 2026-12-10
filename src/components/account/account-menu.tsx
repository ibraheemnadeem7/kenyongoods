"use client";

import { LogOut, Pencil, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

// Your profile photo (or your first initial) in the top bar, the same one your profile shows. Opens a small menu with who you are, Your profile, Edit profile and Sign out.
export function AccountMenu({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const { ready, person } = useProfiles();
  const me = ready ? person(ME) : null;
  const initial = (me && me.name !== "You" ? me.name : (email ?? "?")).charAt(0).toUpperCase();
  const item = "flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[15px] text-ink outline-none hover:bg-[#f3f1ee] focus-visible:bg-[#f3f1ee]";

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Your account"
        onClick={() => setOpen((o) => !o)}
        className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-[#ede5ff] text-[16px] font-semibold text-[#5b21b6] outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 md:size-11"
      >
        {me?.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- a Google photo URL or an uploaded data URL
          <img src={me.photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          initial
        )}
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl bg-white p-2 shadow-[0_12px_40px_rgba(22,18,31,0.14)] ring-1 ring-black/[0.09]">
          <p className="truncate px-3 py-2 text-[13px] text-[#5c566b]">{email ?? "Not signed in (preview)"}</p>
          <Link href="/u/me" role="menuitem" onClick={() => setOpen(false)} className={item}>
            <UserRound className="size-4" aria-hidden="true" />
            Your profile
          </Link>
          <Link href="/profile/edit" role="menuitem" onClick={() => setOpen(false)} className={item}>
            <Pencil className="size-4" aria-hidden="true" />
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
              className={`${item} border-t border-black/[0.06]`}
            >
              <LogOut className="size-4" aria-hidden="true" />
              {busy ? "Signing out…" : "Sign out"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
