import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import "./v9-theme.css";

import { MarketStoreProvider } from "@/components/market/market-store";
import { ProfileStoreProvider } from "@/components/profile/profile-store";
import { V9SignInGate } from "@/components/v9/v9-sign-in-gate";
import { viewerEmail } from "@/lib/viewer";

export const metadata: Metadata = {
  title: "KenyonGoods",
  description: "A move-out marketplace for Kenyon students.",
};

// <body> carries .km-v9 (src/app/v9-theme.css): the v9 look on every page, 2026-11-28.
// `modal` is the @modal slot: a listing opened from a card shows as a pop-up over the current page
// (src/app/@modal/(.)listings/[id]); a direct visit to /listings/[id] shows the full page instead.
// V9SignInGate: the sign-in pop-up over every page for anyone not signed in (2026-12-08).
export default async function RootLayout({ children, modal }: LayoutProps<"/">) {
  const signedIn = !!(await viewerEmail());
  return (
    <html lang="en" className="h-full antialiased">
      <body className="km-v9 min-h-full flex flex-col font-sans">
        {/* Sample marketplace data shared by every page (src/components/market/market-store.tsx), and the
            profiles and ratings built on it (src/components/profile/profile-store.tsx). */}
        <MarketStoreProvider>
          <ProfileStoreProvider>
            {children}
            {modal}
            <V9SignInGate signedIn={signedIn} />
          </ProfileStoreProvider>
        </MarketStoreProvider>
      </body>
    </html>
  );
}
