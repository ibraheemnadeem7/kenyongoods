import type { ReactNode } from "react";

import { GoogleIdentity } from "@/components/profile/google-identity";
import { V9Frame } from "@/components/v9/v9-frame";
import { viewerInfo } from "@/lib/viewer";

// Frame for the signed-in pages: /sell, /listings/[id], /messages, /u/[id] (profiles) and /profile/edit, in the v9
// frame (2026-11-28): buying sidebar, or the seller sidebar on /sell pages, and the v9 top bar.
// Each of those checks sign-in itself (requireViewer) so it can send people back to the right page after /login.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { email, google } = await viewerInfo();
  const preview = !email && process.env.NODE_ENV === "development";

  return (
    <>
      <GoogleIdentity info={google} />
      <V9Frame
        email={email}
        notice={
          preview ? (
            <p className="bg-km-fill px-4 py-2 text-center text-[14px] text-km-text-2">
              Preview: you&rsquo;re not signed in. Outside of <code>npm run dev</code>, this page asks you to sign in first.
            </p>
          ) : null
        }
      >
        <div className="w-full [&_button]:font-[inherit] [&_input]:font-[inherit] [&_select]:font-[inherit] [&_textarea]:font-[inherit]">{children}</div>
      </V9Frame>
    </>
  );
}
