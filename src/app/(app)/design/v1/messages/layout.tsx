import "@fontsource-variable/inter-tight";

import type { ReactNode } from "react";

import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Messages · Design v1 · Kenyon Market" };

// Design v1 inbox (/design/v1/messages and /design/v1/messages/[id]). Needs sign-in like /messages.
export default async function DesignV1MessagesLayout({ children }: { children: ReactNode }) {
  await requireViewer("/design/v1/messages");
  return children;
}
