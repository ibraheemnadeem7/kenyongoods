import "@fontsource-variable/inter-tight";

import { V1ListingDetail } from "@/components/design-v1/v1-listing-detail";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Listing · Design v1 · Kenyon Market" };

// Design v1 preview (2026-10-30): one listing in the Depop style, inside the usual app layout and header.
// Needs sign-in like /listings/[id] (Kenyon students only).
export default async function DesignV1ListingPage({ params }: PageProps<"/design/v1/listings/[id]">) {
  const { id } = await params;
  await requireViewer(`/design/v1/listings/${id}`);
  return <V1ListingDetail id={id} />;
}
