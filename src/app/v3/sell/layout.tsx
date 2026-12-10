import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Selling · KenyonGoods" };

// /v3/sell…: signed-in only, like /sell.
export default async function V3SellLayout({ children }: { children: ReactNode }) {
  await requireViewer("/sell");
  return children;
}
