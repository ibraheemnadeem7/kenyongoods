import { V10EditProfile } from "@/components/v10/v10-edit-profile";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Edit profile · KenyonGoods" };

// /v2/profile/edit: the v10 edit-profile form inside the /v2 frame.
export default async function V2EditProfile() {
  await requireViewer("/v2/profile/edit");
  return <V10EditProfile />;
}
