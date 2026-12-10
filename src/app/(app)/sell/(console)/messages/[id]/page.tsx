import { Inbox } from "@/components/v8/inbox";

export const metadata = { title: "Messages · KenyonGoods" };

// One conversation with a buyer, inside the seller console.
export default async function SellerThreadPage({ params }: PageProps<"/sell/messages/[id]">) {
  const { id } = await params;
  return <Inbox threadId={id} tab="selling" base="/sell/messages" locked />;
}
