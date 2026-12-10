import { V10Browse } from "@/components/v10/v10-browse";

export const metadata = { title: "Browse · KenyonGoods" };

// /v3/browse: Dorm stuff, Free, searches and sorts in the v10 look. A new address from a link (the sidebar, a
// search) starts the page fresh from that address; changes made on the page only rewrite the address in place.
export default async function V3Browse({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <V10Browse key={JSON.stringify(sp)} />;
}
