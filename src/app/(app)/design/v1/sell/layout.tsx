import "@fontsource-variable/inter-tight";

import type { ReactNode } from "react";

import { V1SellNav } from "@/components/design-v1/sell/v1-sell-nav";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Selling · Design v1 · Kenyon Market" };

// Design v1 seller area (2026-10-30): the section buttons and New listing on top, the page under it.
// Needs sign-in like /sell.
export default async function DesignV1SellLayout({ children }: { children: ReactNode }) {
  await requireViewer("/design/v1/sell");
  return (
    <div className="pt-6 font-['Inter_Tight_Variable',system-ui,sans-serif] text-[#111111]">
      <V1SellNav />
      <div className="mt-6">{children}</div>
    </div>
  );
}
