import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter-tight";

import { V1Home } from "@/components/design-v1/v1-home";
import { GoogleIdentity } from "@/components/profile/google-identity";
import { viewerInfo } from "@/lib/viewer";

export const metadata = {
  title: "Design v1 · Kenyon Market",
  description: "Buy and sell with other Kenyon students.",
};

// Design v1 preview (2026-10-30): the Depop-style home page, with the original header. The live home page (/) is unchanged.
export default async function DesignV1Home() {
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V1Home email={email} />
    </>
  );
}
