import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Messages · KenyonGoods" };

// The inbox (/messages and /messages/[id]). Needs sign-in.
export default async function MessagesLayout({ children }: { children: ReactNode }) {
  await requireViewer("/messages");
  return children;
}
