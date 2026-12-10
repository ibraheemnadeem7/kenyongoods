"use client";

import { usePathname } from "next/navigation";

// Which copy of the new-look site this page is in: "" for the main site (the top-bar version, served at plain
// addresses since 2026-12-09: kenyongoods.com/, /listings/…, /sell, …) or "/v2" for the sidebar preview. The v10
// pages are shared by both, so every link they make starts with this. The main site's home is "/" (base || "/").
export function useV10Base(): "" | "/v2" {
  const p = usePathname() ?? "";
  return p === "/v2" || p.startsWith("/v2/") ? "/v2" : "";
}
