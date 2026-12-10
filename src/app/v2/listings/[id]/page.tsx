import { V10ListingPage } from "@/components/v10/v10-listing-page";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Listing · KenyonGoods" };

// /v2/listings/[id]: one listing in the v10 look. Signed out: sign in first, then come back here.
export default async function V2Listing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireViewer(`/v2/listings/${id}`);
  return <V10ListingPage id={id} />;
}
