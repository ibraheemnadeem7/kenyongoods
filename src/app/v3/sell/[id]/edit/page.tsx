import { V10EditListing } from "@/components/v10/v10-edit-listing";

export const metadata = { title: "Edit listing · KenyonGoods" };

// /v3/sell/[id]/edit: edit one of your listings in the v10 look.
export default async function V3EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <V10EditListing id={id} />;
}
