"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { V9ListingModal } from "./v9-listing-modal";

// The pop-up when a listing is opened by its address from another page (a profile's listings, a seller page):
// the @modal slot shows it over that page. Closing goes back, so the address returns to the page underneath.
export function V9ListingPopup({ id }: { id: string }) {
  const router = useRouter();
  const close = useCallback(() => router.back(), [router]);
  return <V9ListingModal id={id} onClose={close} />;
}
