import { V9ListingPage } from "@/components/v9/v9-listing-page";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Listing · KenyonGoods" };

// One listing as a full page (a shared link or a reload). From a card it opens as a pop-up instead.
// Needs sign-in (Kenyon students only).
export default async function ListingPage({ params }: PageProps<"/listings/[id]">) {
  const { id } = await params;
  await requireViewer(`/listings/${id}`);
  return <V9ListingPage id={id} />;
}
