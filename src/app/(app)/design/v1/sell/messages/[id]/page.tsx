import { V1Inbox } from "@/components/design-v1/messages/v1-inbox";

export const metadata = { title: "Messages · Design v1 · Kenyon Market" };

// Design v1: one conversation with a buyer, inside the seller area.
export default async function DesignV1SellerThreadPage({ params }: PageProps<"/design/v1/sell/messages/[id]">) {
  const { id } = await params;
  return <V1Inbox threadId={id} tab="selling" base="/design/v1/sell/messages" locked />;
}
