"use client";

import { Leaf } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { useMarket } from "@/components/market/market-store";
import { useV9Counts } from "@/components/v9/use-v9-counts";
import { dormCats } from "@/components/v8/category-row";

import { useV10Base } from "./use-v10-base";
import { V10Header, type V10Crumb } from "./v10-header";
import { toBase } from "./v10-paths";
import { V10Sidebar, type V10Section } from "./v10-sidebar";
import { V10FooterBand } from "./v10-footer-band";
import { V10TopBar } from "./v10-top-bar";
import { v } from "./v10-ui";

// The frame around every /v2 and /v3 page (2026-12-09). /v2: the sidebar, the top bar with a breadcrumb, the page and
// a footer. /v3: the OLX-style top bar (v10-top-bar.tsx) instead of the sidebar and breadcrumb, the rest the same. All
// on the .km-v10 tokens (src/app/v10-theme.css). Phones get All products / Books / Free tabs under the top bar on the
// browsing pages. Links inside the page that point at the original site (from the few older pieces reused here) are
// sent to their page in this copy instead (v10-paths.ts), so you stay in /v2 or /v3 (/v2 has a "Main site" link to /v3, the main version since 2026-12-09).
export function V10Frame({ email, children }: { email: string | null; children: ReactNode }) {
  const base = useV10Base();
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const { unread } = useMarket();
  const { sections } = useV9Counts();

  const type = params.get("type");
  const cats = (params.get("cat") ?? "").split(",").filter(Boolean);
  const q = params.get("q");
  const browse = path === `${base}/browse`;
  const dorm = cats.length > 0 && cats.every((c) => (dormCats as string[]).includes(c));
  const active: V10Section =
    path === (base || "/")
      ? "books"
      : browse
        ? q
          ? null
          : type === "free"
            ? "free"
            : dorm
              ? "dorm"
              : !cats.length && !type && !params.get("view")
                ? "all"
                : null
        : path === `${base}/sell/new`
          ? "new"
          : path.startsWith(`${base}/sell`)
            ? "sell"
            : path.startsWith(`${base}/messages`)
              ? "messages"
              : null;

  const market = { label: "Market", href: base || "/" };
  const selling = { label: "Selling", href: `${base}/sell` };
  const crumbs: V10Crumb[] =
    path === (base || "/")
      ? [market, { label: "Books" }]
      : browse
        ? [market, { label: q ? `Search: ${q}` : type === "free" ? "Free" : dorm ? "Dorm stuff" : active === "all" ? "All products" : "All listings" }]
        : path.startsWith(`${base}/listings/`)
          ? [market, { label: "Listing" }]
          : path.startsWith(`${base}/messages`)
            ? [{ label: "Messages" }]
            : path === `${base}/sell`
              ? [selling, { label: "Your listings" }]
              : path === `${base}/sell/new`
                ? [selling, { label: "New listing" }]
                : path === `${base}/sell/dashboard`
                  ? [selling, { label: "Dashboard" }]
                  : path.endsWith("/edit") && path.startsWith(`${base}/sell/`)
                    ? [selling, { label: "Edit listing" }]
                    : path.startsWith(`${base}/sell/`)
                      ? [selling, { label: "Listing" }]
                      : path === `${base}/profile/edit`
                        ? [{ label: "Profile", href: `${base}/u/me` }, { label: "Edit profile" }]
                        : path.startsWith(`${base}/u/`)
                          ? [{ label: "Profile" }]
                          : path === `${base}/impact`
                            ? [{ label: "Our impact" }]
                            : [market];

  // /v3 swaps the sidebar and breadcrumb bar for the OLX-style top bar (2026-12-09); its tabs cover phones too.
  const top = base === "";
  const tabs = !top && (path === (base || "/") || browse);

  return (
    <div
      style={v.font}
      className="km-v10 flex min-h-screen bg-white text-zinc-900 antialiased"
      onClickCapture={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = (e.target as HTMLElement).closest("a");
        if (!a || a.target || a.hasAttribute("download") || a.dataset.v10Keep !== undefined) return;
        const to = toBase(a.getAttribute("href") ?? "", base);
        if (!to) return;
        e.preventDefault();
        router.push(to);
      }}
    >
      {top ? null : <V10Sidebar counts={sections} unread={unread} active={active} />}
      <div className="flex min-w-0 flex-1 flex-col">
        {top ? <V10TopBar email={email} unread={unread} active={active} /> : <V10Header email={email} unread={unread} crumbs={crumbs} />}

        {tabs ? (
          <nav aria-label="Market" className="flex gap-1 border-b border-zinc-200 px-4 py-2 lg:hidden">
            {[
              { href: `${base}/browse`, label: "All products", on: active === "all" },
              { href: base || "/", label: "Books", on: active === "books" },
              { href: `${base}/browse?type=free`, label: "Free", on: active === "free" },
            ].map((s) => (
              <Link
                key={s.label}
                href={s.href}
                aria-current={s.on ? "page" : undefined}
                className={`${v.btn} h-8 px-3 text-[0.8125rem] ${s.on ? "bg-zinc-100 text-zinc-900" : "text-zinc-600 hover:bg-zinc-100"}`}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        ) : null}

        {/* /v3: the page is centred (1152px; 1376px from a 1440px-wide window), lined up with the top bar's rows, like OLX's. */}
        <main className={`w-full flex-1 py-6 lg:py-8 ${top ? "px-4" : "px-4 sm:px-6 lg:px-8"}`}>
          <div className={`mx-auto ${top ? "max-w-[1152px] min-[90rem]:max-w-[1376px]" : "max-w-[1360px]"}`}>{children}</div>
        </main>

        {top ? (
          <V10FooterBand base={base} />
        ) : (
          <footer className="flex flex-col gap-2 border-t border-zinc-200 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="flex flex-wrap items-center gap-x-1.5">
              <Leaf className="size-3.5 text-(--w-free)" aria-hidden="true" />
              <span className="font-medium text-zinc-700">Reuse before you toss.</span> Only for @kenyon.edu students
            </p>
            <p className="flex gap-4">
              <Link href={`${base}/impact`} className={`rounded-sm hover:text-zinc-900 ${v.focus}`}>
                Our impact
              </Link>
              <Link href="/" data-v10-keep="" className={`rounded-sm hover:text-zinc-900 ${v.focus}`}>
                Main site
              </Link>
            </p>
          </footer>
        )}
      </div>
    </div>
  );
}
