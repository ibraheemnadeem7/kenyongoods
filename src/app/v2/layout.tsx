import type { ReactNode } from "react";

import "../v10-theme.css";

import { GoogleIdentity } from "@/components/profile/google-identity";
import { V10Frame } from "@/components/v10/v10-frame";
import { viewerInfo } from "@/lib/viewer";

export const metadata = { robots: { index: false } };

// Every /v2 page (2026-12-09, docs/decisions.md): the whole site again in the plainer v10 look, next to the original.
// The frame (sidebar, top bar, footer) and the .km-v10 tokens come from here; the pages are in src/components/v10/.
export default async function V2Layout({ children }: { children: ReactNode }) {
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V10Frame email={email}>{children}</V10Frame>
    </>
  );
}
