import type { ReactNode } from "react";

import { SellerMenu } from "@/components/v8/seller-menu";

// The seller console frame for /sell, /sell/[id], /sell/messages and /sell/dashboard. From 1024px the v9 seller
// sidebar is the menu (src/components/v9/v9-seller-sidebar.tsx); below that, the v8 menu shows as a row of pills.
// /sell/new and /sell/[id]/edit are full-width forms without it.
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 pt-6 sm:pt-8 lg:flex-row lg:items-start lg:gap-10">
      <div className="lg:hidden">
        <SellerMenu />
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
