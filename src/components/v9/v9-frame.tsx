"use client";

import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";

import { V9Footer } from "./v9-footer";
import { V9LinkSidebar } from "./v9-link-sidebar";
import { V9LinkTopBar } from "./v9-link-top-bar";
import { V9PromoBar } from "./v9-promo-bar";
import { V9MobileSellBar } from "./v9-mobile-sell-bar";
import { V9SellerSidebar } from "./v9-seller-sidebar";

// The v9 frame around every page (2026-11-28): the left sidebar, the top bar, the page, the footer. The buying page
// passes its own sidebar and top bar (they filter in place); every other page gets these defaults, which open the
// buying page with that filter in the address (/?cat=books, /?q=lamp). Selling pages (/sell...) get
// the seller sidebar instead; every other page gets the floating "Your listings" / "Create a listing" pair on phones. `notice` is a line under the top bar (the dev preview note). The green impact bar sits on top of every page.
// The green top bar (V9PromoBar) is switched off for now (2026-12-08). Set this to true to bring it back.
const SHOW_PROMO_BAR = false;

export function V9Frame({
  email,
  sidebar,
  topBar,
  promo = true,
  notice,
  children,
}: {
  email: string | null;
  sidebar?: ReactNode;
  topBar?: ReactNode;
  promo?: boolean;
  notice?: ReactNode;
  children: ReactNode;
}) {
  const path = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);
  const selling = path.startsWith("/sell");

  return (
    <div className="km-v9 flex min-h-screen flex-col antialiased">
      {promo && SHOW_PROMO_BAR ? <V9PromoBar /> : null}
      <div className="flex flex-1">
        {sidebar ?? (selling ? <V9SellerSidebar /> : <V9LinkSidebar searchRef={searchRef} />)}
        <div className="flex min-w-0 flex-1 flex-col">
          {topBar ?? <V9LinkTopBar email={email} searchRef={searchRef} buying={!selling} />}
          {notice}
          <main className="flex-1 px-4 pb-24 sm:px-8">{children}</main>
          <V9Footer />
          {selling ? null : <div aria-hidden="true" className="h-20 lg:hidden" />}
        </div>
      </div>
      {selling ? null : <V9MobileSellBar />}
    </div>
  );
}

