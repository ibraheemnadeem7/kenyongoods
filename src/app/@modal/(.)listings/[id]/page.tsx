import { V9ListingPopup } from "@/components/v9/v9-listing-popup";
import { requireViewer } from "@/lib/viewer";

// A listing opened from a card: the same content as /listings/[id], as a pop-up over the page you were on.
// Needs sign-in, like the full page.
export default async function ListingPopup({ params }: PageProps<"/listings/[id]">) {
  const { id } = await params;
  await requireViewer(`/listings/${id}`);
  return <V9ListingPopup id={id} />;
}
