import type { ReactNode } from "react";

import { V2SellNav } from "@/components/design-v2/sell/v2-sell-nav";
import { V2Shell } from "@/components/design-v2/v2-shell";
import { GoogleIdentity } from "@/components/profile/google-identity";
import { requireViewer, viewerInfo } from "@/lib/viewer";

export const metadata = { title: "Selling · Design v2 · Kenyon Market" };

// Design v2 seller area (2026-10-31): the sidebar (New listing, Listings, Messages, Dashboard) beside the page; a row
// above it on narrow screens. Needs sign-in like /sell.
export default async function DesignV2SellLayout({ children }: { children: ReactNode }) {
  await requireViewer("/design/v2/sell");
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V2Shell email={email} active="sell" preview={!email && process.env.NODE_ENV === "development"}>
        <div className="grid gap-6 pb-20 pt-6 sm:pt-8 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-12">
          <V2SellNav />
          <div className="min-w-0">{children}</div>
        </div>
      </V2Shell>
    </>
  );
}
