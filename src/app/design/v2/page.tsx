import { V2Home } from "@/components/design-v2/v2-home";
import { GoogleIdentity } from "@/components/profile/google-identity";
import { viewerInfo } from "@/lib/viewer";

export const metadata = {
  title: "Design v2 · Kenyon Market",
  description: "Buy and sell with other Kenyon students.",
};

// Design v2 preview home (2026-10-31). The live home page (/) is unchanged.
export default async function DesignV2Home() {
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V2Home email={email} />
    </>
  );
}
