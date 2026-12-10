"use client";

import { MessageSquare, Package, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { V9Wordmark } from "@/components/v9/v9-wordmark";

import { useV10Base } from "./use-v10-base";

export type V10Section = "all" | "books" | "dorm" | "free" | "new" | "sell" | "messages" | null;

// The v10 sidebar (from 1024px). Its content is v10's ("Browse": All products (everything, books too; it replaced
// Dorm stuff on 2026-12-09), Books, Free with counts; "Selling":
// Create a listing, Your listings, Messages), its look is the original v9 sidebar's at v10's smaller sizes (14px
// text, 36px rows; 2026-12-09): the KenyonGoods.com wordmark, the category pictures in small round tiles, the
// current page as a purple pill, a purple "Create a listing" button and an outlined "Your listings" button.
// Every link stays inside /v2.
export function V10Sidebar({ counts, unread, active }: { counts: { books: number; dorm: number; free: number }; unread: number; active: V10Section }) {
  const base = useV10Base();
  const browse = [
    { key: "all", href: `${base}/browse`, label: "All products", icon: "furniture", count: counts.dorm + counts.books },
    { key: "books", href: base || "/", label: "Books", icon: "books", count: counts.books },
    { key: "free", href: `${base}/browse?type=free`, label: "Free", icon: "free", count: counts.free },
  ];
  const label = "px-2 pb-1.5 text-xs font-medium text-zinc-500";
  const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--w-cta)";

  return (
    <aside className="no-scrollbar sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-zinc-200 bg-white px-4 pb-8 pt-4 lg:flex">
      <div className="origin-left scale-[0.8] px-1">
        <V9Wordmark href={base || "/"} />
      </div>

      <nav aria-label="Market" className="mt-3">
        <p className={label}>Browse</p>
        <ul className="space-y-0.5">
          {browse.map((s) => {
            const on = active === s.key;
            return (
              <li key={s.key}>
                <Link
                  href={s.href}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium transition-colors ${on ? "bg-(--w-brand) text-white" : "text-zinc-900 hover:bg-(--w-tile)"} ${focus}`}
                >
                  <span className={`flex size-6 shrink-0 items-center justify-center rounded-full ${on ? "bg-white" : "bg-(--w-tile)"}`}>
                    <Image src={`/categories/${s.icon}.svg`} alt="" width={16} height={16} className="size-4" unoptimized />
                  </span>
                  <span className="flex-1 truncate">{s.label}</span>
                  <span className={`text-xs font-medium tabular-nums ${on ? "text-white/80" : "text-zinc-500"}`}>{s.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mx-1 my-3 border-t border-zinc-200" />

        <p className={label}>Selling</p>
        <Link
          href={`${base}/sell/new`}
          aria-current={active === "new" ? "page" : undefined}
          className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-(--w-brand) px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 ${focus}`}
        >
          <Plus className="size-4" strokeWidth={2.5} aria-hidden="true" />
          Create a listing
        </Link>
        <Link
          href={`${base}/sell`}
          aria-current={active === "sell" ? "page" : undefined}
          className={`mt-1.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border-[1.5px] border-(--w-brand) px-4 text-sm font-medium text-(--w-brand) transition-colors hover:bg-(--w-tint) ${active === "sell" ? "bg-(--w-tint)" : "bg-white"} ${focus}`}
        >
          <Package className="size-4" strokeWidth={2.25} aria-hidden="true" />
          Your listings
        </Link>
        <Link
          href={`${base}/messages`}
          aria-current={active === "messages" ? "page" : undefined}
          className={`mt-1.5 flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium transition-colors ${active === "messages" ? "bg-(--w-brand) text-white" : "text-zinc-900 hover:bg-(--w-tile)"} ${focus}`}
        >
          <MessageSquare className="ml-1 size-4" strokeWidth={2} aria-hidden="true" />
          <span className="flex-1">Messages</span>
          {unread ? (
            <span className="flex min-w-5 items-center justify-center rounded-full bg-(--w-price) px-1.5 text-[0.6875rem] font-semibold leading-5 text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>
      </nav>
    </aside>
  );
}
