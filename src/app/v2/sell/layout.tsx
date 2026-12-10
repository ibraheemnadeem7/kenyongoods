import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Selling · KenyonGoods" };

// /v2/sell…: signed-in only, like /sell.
export default async function V2SellLayout({ children }: { children: ReactNode }) {
  await requireViewer("/v2/sell");
  return children;
}
