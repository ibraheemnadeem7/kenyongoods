import { GoogleIdentity } from "@/components/profile/google-identity";
import { V9Home } from "@/components/v9/v9-home";
import { viewerInfo } from "@/lib/viewer";

export const metadata = {
  title: "KenyonGoods",
  description: "Buy and sell with other Kenyon students.",
};

// Main page: v9 (2026-11-28, docs/decisions.md), laid out like Weee!. The v8 home is still in
// src/components/v8/home.tsx. Reads who's signed in so the top bar can show their account.
export default async function Home() {
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V9Home email={email} booksLayout="v2" />
    </>
  );
}
