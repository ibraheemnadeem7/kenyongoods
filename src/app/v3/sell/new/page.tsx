import { V10ListingForm } from "@/components/v10/v10-listing-form";

export const metadata = { title: "New listing · KenyonGoods" };

// /v3/sell/new: create a listing in the v10 look.
export default function V3NewListing() {
  return <V10ListingForm />;
}
