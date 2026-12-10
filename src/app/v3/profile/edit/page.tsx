import { V10EditProfile } from "@/components/v10/v10-edit-profile";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Edit profile · KenyonGoods" };

// /v3/profile/edit: the v10 edit-profile form inside the /v3 frame.
export default async function V3EditProfile() {
  await requireViewer("/profile/edit");
  return <V10EditProfile />;
}
