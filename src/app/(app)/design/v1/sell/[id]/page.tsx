import { V1SellerListing } from "@/components/design-v1/sell/v1-seller-listing";

export const metadata = { title: "Your listing · Design v1 · Kenyon Market" };

// Design v1: one of your listings, with its plan, latest message and actions.
export default async function DesignV1SellerListingPage({ params }: PageProps<"/design/v1/sell/[id]">) {
  const { id } = await params;
  return <V1SellerListing id={id} />;
}
