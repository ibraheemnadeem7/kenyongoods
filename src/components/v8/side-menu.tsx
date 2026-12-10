"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export type SideItem = { key: string; label: string; href?: string; onClick?: () => void; on: boolean; count?: number; badge?: boolean };

// The sticky left menu on profile-type pages (docs/theme-spec-v8.md 5.11): a small header, then 48px rows; the
// current row is gray with a black bar on its left. Phones: a sticky sideways row of pills under the header.
export function SideMenu({ label, header, top, items }: { label: string; header?: ReactNode; top?: ReactNode; items: SideItem[] }) {
  const meta = (i: SideItem) =>
    i.count === undefined ? null : i.badge ? (
      i.count ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-km-green px-1 text-[12px] font-bold tabular-nums text-white">
          {i.count}
          <span className="sr-only"> unread</span>
        </span>
      ) : null
    ) : (
      <span className="text-[14px] font-normal tabular-nums opacity-60">{i.count}</span>
    );

  const desktopRow = (on: boolean) =>
    `relative flex h-12 w-full items-center gap-3 px-4 text-left text-[18px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-km-ink ${
      on ? "bg-km-fill-strong text-km-ink before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-km-ink" : "text-km-text-2 hover:bg-km-fill"
    }`;
  const phonePill = (on: boolean) =>
    `flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[16px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-km-ink ${
      on ? "bg-km-button text-white" : "bg-km-fill text-km-ink"
    }`;

  return (
    <>
      <aside className="sticky top-24 hidden w-[276px] shrink-0 self-start lg:block">
        {header ? <div className="pb-4">{header}</div> : null}
        {top ? <div className="pb-4">{top}</div> : null}
        <nav aria-label={label} className="border-t border-km-line pt-2">
          {items.map((i) =>
            i.href ? (
              <Link key={i.key} href={i.href} aria-current={i.on ? "page" : undefined} className={desktopRow(i.on)}>
                <span className="flex-1">{i.label}</span>
                {meta(i)}
              </Link>
            ) : (
              <button key={i.key} type="button" aria-current={i.on ? "true" : undefined} onClick={i.onClick} className={desktopRow(i.on)}>
                <span className="flex-1">{i.label}</span>
                {meta(i)}
              </button>
            ),
          )}
        </nav>
      </aside>
      <div className="-mx-4 px-4 lg:hidden">
        <nav aria-label={label} className="relative flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {top}
          {items.map((i) =>
            i.href ? (
              <Link key={i.key} href={i.href} aria-current={i.on ? "page" : undefined} className={phonePill(i.on)}>
                {i.label}
                {meta(i)}
              </Link>
            ) : (
              <button key={i.key} type="button" aria-current={i.on ? "true" : undefined} onClick={i.onClick} className={phonePill(i.on)}>
                {i.label}
                {meta(i)}
              </button>
            ),
          )}
        </nav>
      </div>
    </>
  );
}
