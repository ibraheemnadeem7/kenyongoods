import { V10BooksPage } from "@/components/v10/v10-books-page";

export const metadata = {
  title: "KenyonGoods · Buy and sell at Kenyon",
  description: "Buy and sell books with other Kenyon students.",
};

// The Books page in the plainer v10 look (2026-12-09, docs/decisions.md), the start of the /v3 copy of the site.
export default function V3Books() {
  return <V10BooksPage />;
}
