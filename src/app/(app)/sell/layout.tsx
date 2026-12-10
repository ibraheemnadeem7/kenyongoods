import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Selling · KenyonGoods" };

// Seller area (/sell, /sell/new, /sell/dashboard, /sell/[id]/edit). Needs sign-in.
export default async function SellLayout({ children }: { children: ReactNode }) {
  await requireViewer("/sell");
  return children;
}
