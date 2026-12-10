import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Messages · KenyonGoods" };

// /v3/messages: signed-in only, like /messages.
export default async function V3MessagesLayout({ children }: { children: ReactNode }) {
  await requireViewer("/messages");
  return children;
}
