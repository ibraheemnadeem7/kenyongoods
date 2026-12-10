import type { ReactNode } from "react";

// /v9 was the preview address for the v9 look (2026-11-28). v9 is now the whole site; the page redirects to /.
export default function V9Layout({ children }: { children: ReactNode }) {
  return children;
}
