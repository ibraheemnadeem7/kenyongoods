"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { AccountMenu } from "./account-menu";
import { BuySellToggle } from "./buy-sell-toggle";
import { Drawer } from "./drawer";
import { MessagesButton } from "./messages-button";
import { Wordmark } from "./wordmark";

// The v8 header (docs/theme-spec-v8.md 5.1). 64px, white, hairline under it, sticky.
// Desktop: menu, wordmark, Buy | Sell, Pickup near, search, messages, account in one row.
// Phones: menu, wordmark, messages, account; then Buy | Sell and Pickup near; then search.
// `pickup` and `search` are only passed on the buying page.
export function Header({
  email,
  active,
  pickup,
  search,
}: {
  email: string | null;
  active?: "buy" | "sell" | null; // worked out from the address when left out
  pickup?: ReactNode;
  search?: ReactNode;
}) {
  const [drawer, setDrawer] = useState(false);
  const path = usePathname();
  const side = active !== undefined ? active : path.startsWith("/sell") ? "sell" : path === "/" || path.startsWith("/listings") ? "buy" : null;
  const signedIn = !!email || process.env.NODE_ENV === "development";

  return (
    <header className="sticky top-0 z-30 border-b border-km-line bg-white">
      <div className="mx-auto flex max-w-[1920px] flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-10 lg:h-16 lg:flex-nowrap lg:gap-x-5 lg:py-0">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={drawer}
          onClick={() => setDrawer(true)}
          className="order-1 -ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-km-ink outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink sm:size-10"
        >
          <Menu className="size-6" aria-hidden="true" />
        </button>
        <div className="order-2">
          <Wordmark />
        </div>

        <div className="order-4 flex w-full items-center gap-2 lg:order-3 lg:w-auto lg:gap-4">
          <BuySellToggle active={side} />
          {pickup}
        </div>

        {search ? <div className="order-5 flex w-full lg:order-4 lg:w-auto lg:flex-1">{search}</div> : <div className="hidden flex-1 lg:order-4 lg:block" />}

        <div className="order-3 ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:order-5 lg:ml-0">
          {signedIn ? <MessagesButton /> : null}
          <AccountMenu email={email} />
        </div>
      </div>
      <Drawer open={drawer} onClose={() => setDrawer(false)} email={email} />
    </header>
  );
}
