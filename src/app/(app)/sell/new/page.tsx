import { ListingForm } from "@/components/v8/listing-form";

export const metadata = { title: "New listing · KenyonGoods" };

// Add a listing: AI or manual, then Photos, Details, Price, Review (docs/feature-inventory.md 4.4).
export default function NewListingPage() {
  return <ListingForm />;
}
