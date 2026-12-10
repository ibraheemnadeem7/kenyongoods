import { V2ListingDetail } from "@/components/design-v2/v2-listing-detail";
import { V2Shell } from "@/components/design-v2/v2-shell";
import { GoogleIdentity } from "@/components/profile/google-identity";
import { requireViewer, viewerInfo } from "@/lib/viewer";

export const metadata = { title: "Listing · Design v2 · Kenyon Market" };

// Design v2 preview (2026-10-31): one listing in the v2 look. Needs sign-in like /listings/[id] (Kenyon students only).
export default async function DesignV2ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireViewer(`/design/v2/listings/${id}`);
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V2Shell email={email} active="buy" preview={!email && process.env.NODE_ENV === "development"}>
        <V2ListingDetail id={id} />
      </V2Shell>
    </>
  );
}
