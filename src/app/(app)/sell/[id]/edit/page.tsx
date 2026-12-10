import { EditListing } from "@/components/v8/edit-listing";

export const metadata = { title: "Edit listing · KenyonGoods" };

// Edit one of your listings, opened from Edit on /sell/[id] or the listing page.
export default async function EditListingPage({ params }: PageProps<"/sell/[id]/edit">) {
  const { id } = await params;
  return <EditListing id={id} />;
}
