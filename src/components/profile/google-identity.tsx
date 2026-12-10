"use client";

import { useEffect } from "react";

import type { GoogleInfo } from "./people";
import { useProfiles } from "./profile-store";

// Hands the signed-in person's Google name and photo (read on the server) to the profile store. Renders nothing.
export function GoogleIdentity({ info }: { info: GoogleInfo }) {
  const { setGoogle } = useProfiles();
  useEffect(() => setGoogle(info), [info, setGoogle]);
  return null;
}
