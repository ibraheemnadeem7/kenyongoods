import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Messages · KenyonGoods" };

// /v2/messages: signed-in only, like /messages.
export default async function V2MessagesLayout({ children }: { children: ReactNode }) {
  await requireViewer("/v2/messages");
  return children;
}
