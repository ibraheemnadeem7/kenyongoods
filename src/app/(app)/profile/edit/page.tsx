import { EditProfile } from "@/components/v8/edit-profile";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Edit profile · KenyonGoods" };

// Your photo, name, class year, dorm and bio, and the people you've blocked. Opened from the account menu.
export default async function EditProfileRoute() {
  await requireViewer("/profile/edit");
  return <EditProfile />;
}
