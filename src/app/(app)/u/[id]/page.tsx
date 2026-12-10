import { ProfilePage } from "@/components/v8/profile-page";
import { requireViewer } from "@/lib/viewer";

export const metadata = { title: "Profile · KenyonGoods" };

// A student's profile: listings, what they've sold, and ratings as a seller and as a buyer. /u/me is your own.
// Needs sign-in (Kenyon students only).
export default async function ProfileRoute({ params }: PageProps<"/u/[id]">) {
  const { id } = await params;
  await requireViewer(`/u/${id}`);
  return <ProfilePage id={decodeURIComponent(id)} />;
}
