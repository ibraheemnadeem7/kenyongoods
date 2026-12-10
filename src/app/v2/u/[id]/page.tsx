import { V10ProfilePage } from "@/components/v10/v10-profile-page";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Profile · KenyonGoods" };

// /v2/u/[id] (and /v2/u/me): a profile in the v10 look. Signed-in only, like /u/[id].
export default async function V2Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireViewer(`/v2/u/${id}`);
  return <V10ProfilePage id={decodeURIComponent(id)} />;
}
