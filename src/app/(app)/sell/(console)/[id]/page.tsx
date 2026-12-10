import { SellerListing } from "@/components/v8/seller-listing";

export const metadata = { title: "Your listing · KenyonGoods" };

// One of your listings: actions, plan, and the latest buyer message (docs/feature-inventory.md 4.6).
export default async function SellerListingRoute({ params }: PageProps<"/sell/[id]">) {
  const { id } = await params;
  return <SellerListing id={id} />;
}
