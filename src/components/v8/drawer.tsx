"use client";

import { BarChart3, Leaf, List, LogOut, MessageCircle, Pencil, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";

import { Avatar } from "./avatar";

// The menu button's drawer (docs/theme-spec-v8.md 5.2): a white sheet from the left over the scrim.
export function Drawer({ open, onClose, email }: { open: boolean; onClose: () => void; email: string | null }) {
  const { unread } = useMarket();
  const { ready, person } = useProfiles();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const signedIn = !!email || process.env.NODE_ENV === "development";
  const me = ready ? person(ME) : null;
  const name = me && me.name !== "You" ? me.name : (email ?? "");

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = scroll;
      back?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const row =
    "flex h-14 items-center gap-4 rounded-km-input px-3 text-[18px] font-medium text-km-ink outline-none hover:bg-km-fill focus-visible:bg-km-fill";
  const links = [
    { href: "/", label: "Buy", Icon: ShoppingBag, count: 0 },
    { href: "/sell", label: "Your listings", Icon: List, count: 0 },
    { href: "/messages", label: "Messages", Icon: MessageCircle, count: unread },
    { href: "/sell/dashboard", label: "Dashboard", Icon: BarChart3, count: 0 },
    { href: "/profile/edit", label: "Edit profile", Icon: Pencil, count: 0 },
    { href: "/impact", label: "Our impact", Icon: Leaf, count: 0 },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-km-scrim motion-safe:animate-[km-fade_200ms_ease-out]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="flex h-full w-[320px] max-w-[85vw] flex-col bg-white p-4 motion-safe:animate-[km-slide-in_200ms_ease-out]"
      >
        <div className="flex items-start justify-between">
          {signedIn ? (
            <Link href="/u/me" onClick={onClose} className="flex items-center gap-3 rounded-km-input p-2 outline-none hover:bg-km-fill focus-visible:bg-km-fill">
              <Avatar name={name} photo={me?.photo} size={48} />
              <span>
                <span className="block text-[18px] font-medium text-km-ink">{name || "You"}</span>
                <span className="block text-[14px] text-km-text-3">View profile</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          <button type="button" aria-label="Close menu" onClick={onClose} className="flex size-10 items-center justify-center rounded-full outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink">
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        {signedIn ? (
          <>
            <nav aria-label="Main" className="mt-4 flex flex-col">
              {links.map(({ href, label, Icon, count }) => (
                <Link key={href} href={href} onClick={onClose} className={row}>
                  <Icon className="size-6" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {count ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-km-green px-1 text-[12px] font-bold tabular-nums text-white">
                      {count > 9 ? "9+" : count}
                      <span className="sr-only"> unread</span>
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>
            {email && supabaseConfigured ? (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await createClient().auth.signOut();
                  onClose();
                  router.push("/");
                  router.refresh();
                }}
                className={`${row} mt-auto`}
              >
                <LogOut className="size-6" aria-hidden="true" />
                {busy ? "Signing out…" : "Sign out"}
              </button>
            ) : null}
          </>
        ) : (
          <Link
            href="/login"
            onClick={onClose}
            className="mt-6 flex h-14 items-center justify-center rounded-km-input bg-km-button text-[18px] font-medium text-white outline-none hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
          >
            Sign in
          </Link>
        )}
        {signedIn ? null : (
          <Link href="/impact" onClick={onClose} className={`${row} mt-4`}>
            <Leaf className="size-6" aria-hidden="true" />
            Our impact
          </Link>
        )}
      </div>
    </div>
  );
}
