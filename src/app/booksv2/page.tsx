import { GoogleIdentity } from "@/components/profile/google-identity";
import { V9Home } from "@/components/v9/v9-home";
import { viewerInfo } from "@/lib/viewer";

export const metadata = {
  title: "Books (old layout) · KenyonGoods",
  description: "Buy and sell books with other Kenyon students.",
  robots: { index: false },
};

// The previous Books layout, kept to compare (2026-12-09, docs/decisions.md): the home page "/" now uses the second
// layout (v9-books-v2.tsx); this address shows the same page with the first one (v9-books.tsx).
export default async function BooksV2() {
  const { email, google } = await viewerInfo();
  return (
    <>
      <GoogleIdentity info={google} />
      <V9Home email={email} booksLayout="v1" />
    </>
  );
}
