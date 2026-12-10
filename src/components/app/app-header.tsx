"use client";

import { usePathname } from "next/navigation";

import { AccountMenu } from "../account/account-menu";
import { BuySellSwitch } from "../account/buy-sell-switch";
import { V1Logo } from "../design-v1/v1-logo";
import { V7Logo } from "../market-v7/v7-logo";
import { InboxLink } from "./inbox-link";

// The /design/v1 preview pages show the Gambier Goods logo instead (2026-10-30).
// Top bar for the signed-in pages (/sell, /listings, /messages): logo, Buy | Sell, Messages, account.
// The switch shows Sell on /sell pages, Buy on listing pages, and neither in the inbox. On narrow phones the
// controls wrap under the logo, like the home page header.
export function AppHeader({ email }: { email: string | null }) {
  const path = usePathname();
  const p = path.replace(/^\/design\/v1/, ""); // the /design/v1 preview mirrors the same sections
  const active = p.startsWith("/sell") ? "sell" : p.startsWith("/listings") ? "buy" : null;
  return (
    <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6 md:py-4">
        {path.startsWith("/design/v1") ? <V1Logo /> : <V7Logo />}
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <BuySellSwitch active={active} />
          <InboxLink />
          <AccountMenu email={email} />
        </div>
      </div>
    </header>
  );
}
