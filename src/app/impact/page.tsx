import { GoogleIdentity } from "@/components/profile/google-identity";
import { V9ImpactPage } from "@/components/v9/v9-impact-page";
import { viewerInfo } from "@/lib/viewer";

export const metadata = {
  title: "Our impact · KenyonGoods",
  description: "How much stuff Kenyon students have kept out of the dumpster by passing it on.",
};

// The impact page (/impact), in the v9 look since 2026-11-29 (the navy v8 version is src/components/v8/impact-page.tsx).
// Open to everyone, signed in or not.
export default async function Impact() {
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V9ImpactPage email={email} />
    </>
  );
}
