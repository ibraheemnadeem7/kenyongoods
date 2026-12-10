"use client";

import { useRouter } from "next/navigation";
import { useState, type RefObject } from "react";

import { categoryNames } from "@/lib/market/filters";

import { V9PickupBox } from "./v9-pickup-box";
import { V9TopBar, type V9MobileCat } from "./v9-top-bar";

// The top bar on pages other than the buying page: Enter searches the buying page; Pickup near and the three
// sections open it filtered.
export function V9LinkTopBar({ email, searchRef, buying }: { email: string | null; searchRef: RefObject<HTMLInputElement | null>; buying: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const mobileCats: V9MobileCat[] = buying
    ? [
        { key: "dorm", label: "All items", icon: "furniture", on: false, onPick: () => router.push(`/?cat=${Object.keys(categoryNames).join(",")}`) },
        { key: "books", label: "Books", icon: "books", on: false, onPick: () => router.push("/?cat=books") },
        { key: "free", label: "Free", icon: "free", on: false, onPick: () => router.push("/?type=free") },
      ]
    : [];
  return (
    <V9TopBar
      email={email}
      query={query}
      onQuery={setQuery}
      onSubmit={() => query.trim() && router.push(`/?q=${encodeURIComponent(query.trim())}`)}
      searchRef={searchRef}
      pickup={buying ? <V9PickupBox picked={null} onPick={(a) => router.push(a ? `/?area=${a}` : "/")} /> : null}
      mobileCats={mobileCats}
    />
  );
}
