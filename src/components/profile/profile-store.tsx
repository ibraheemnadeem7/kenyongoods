"use client";

import { useContext, type ReactNode } from "react";

import { liveData } from "@/lib/supabase/config";

import { LiveProfileProvider } from "./live-profile-store";
import { ProfileCtx } from "./profile-context";
import { SampleProfileProvider } from "./sample-profile-store";

export type { ProfileStore, ToRate } from "./profile-context";

// Profiles and ratings for every page (see profile-context.ts): Supabase when the app has its keys, otherwise the
// sample data saved in this browser. Sits inside MarketStoreProvider, which it reads for sales and messages.
export function ProfileStoreProvider({ children }: { children: ReactNode }) {
  return liveData ? <LiveProfileProvider>{children}</LiveProfileProvider> : <SampleProfileProvider>{children}</SampleProfileProvider>;
}

export function useProfiles() {
  const s = useContext(ProfileCtx);
  if (!s) throw new Error("useProfiles must be used inside ProfileStoreProvider");
  return s;
}
