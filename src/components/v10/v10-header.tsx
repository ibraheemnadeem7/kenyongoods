"use client";

import { ChevronRight, MessageSquare, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";
import { V10Avatar } from "./v10-avatar";

import { useV10Base } from "./use-v10-base";
import { V10Logo } from "./v10-logo";
import { v } from "./v10-ui";

export type V10Crumb = { label: string; href?: string };

// The v10 top bar: a breadcrumb (Market › Books, Selling › Your listings…) on the left, then a search over every
// listing (opens /v2/browse?q=), Messages with the unread count, a purple "Sell" button and your photo (your
// profile). On phones the logo takes the breadcrumb's place.
export function V10Header({ email, unread, crumbs }: { email: string | null; unread: number; crumbs: V10Crumb[] }) {
  const base = useV10Base();
  const router = useRouter();
  const [q, setQ] = useState("");
  const { ready, person } = useProfiles();
  const me = ready ? person(ME) : null;
  const signedIn = !!email || process.env.NODE_ENV === "development";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <div className="lg:hidden">
        <V10Logo small />
      </div>
      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex">
        {crumbs.map((c, i) => (
          <span key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
            {i ? <ChevronRight className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" /> : null}
            {c.href && i < crumbs.length - 1 ? (
              <Link href={c.href} className={`truncate rounded-sm text-zinc-500 hover:text-zinc-900 ${v.focus}`}>
                {c.label}
              </Link>
            ) : (
              <span
                aria-current={i === crumbs.length - 1 ? "page" : undefined}
                className={`truncate ${i === crumbs.length - 1 ? "font-medium text-zinc-900" : "text-zinc-500"}`}
              >
                {c.label}
              </span>
            )}
          </span>
        ))}
      </nav>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) router.push(`${base}/browse?q=${encodeURIComponent(q.trim())}`);
        }}
        className="relative ml-auto hidden w-full max-w-xs md:block"
      >
        <label htmlFor="v10-global-search" className="sr-only">
          Search all listings
        </label>
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
        <input
          id="v10-global-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search all listings…"
          className={`${v.input} pl-8`}
        />
      </form>

      <div className="ml-auto flex items-center gap-2 md:ml-0">
        <Link href={`${base}/messages`} aria-label={unread ? `Messages, ${unread} unread` : "Messages"} className={`${v.btn} ${v.ghost} relative size-9`}>
          <MessageSquare aria-hidden="true" />
          {unread ? (
            <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[0.625rem] font-semibold leading-4 text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>
        <Link href={`${base}/sell/new`} className={`${v.btn} ${v.primary} ${v.md} max-sm:px-3`}>
          <Plus aria-hidden="true" />
          Sell
        </Link>
        {signedIn ? (
          <Link href={`${base}/u/me`} aria-label="Your profile" className={`rounded-full ${v.focus}`}>
            <V10Avatar name={me?.name ?? "You"} photo={me?.photo} size={36} />
          </Link>
        ) : (
          <Link href="/login?next=/v2" className={`${v.btn} ${v.outline} ${v.md}`}>
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
