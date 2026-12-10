"use client";

import { useRouter } from "next/navigation";
import type { RefObject } from "react";

import { categoryNames } from "@/lib/market/filters";

import { useV9Counts } from "./use-v9-counts";
import { V9Sidebar } from "./v9-sidebar";

// The sidebar on pages other than the buying page: each item opens the buying page with that filter.
export function V9LinkSidebar({ searchRef }: { searchRef: RefObject<HTMLInputElement | null> }) {
  const router = useRouter();
  const { sections } = useV9Counts();
  return (
    <V9Sidebar
      pickup={null}
      onPickup={(a) => router.push(a ? `/?area=${a}` : "/")}
      onSearch={() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        searchRef.current?.focus();
      }}
      picked={null}
      onPick={(s) => router.push(s === "dorm" ? `/?cat=${Object.keys(categoryNames).join(",")}` : s === "books" ? "/?cat=books" : s === "free" ? "/?type=free" : "/")}
      counts={{ ...sections, dorm: sections.dorm + sections.books }}
    />
  );
}
