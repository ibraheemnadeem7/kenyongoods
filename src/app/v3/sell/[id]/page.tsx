import { V10SellerListing } from "@/components/v10/v10-seller-listing";

export const metadata = { title: "Your listing · KenyonGoods" };

// /v3/sell/[id]: one of your listings, in the v10 look.
export default async function V3SellerListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <V10SellerListing id={id} />;
}
