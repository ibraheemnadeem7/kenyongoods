import { V1Inbox } from "@/components/design-v1/messages/v1-inbox";

export const metadata = { title: "Messages · Design v1 · Kenyon Market" };

// Design v1: messages from buyers, inside the seller area.
export default function DesignV1SellerMessagesPage() {
  return <V1Inbox threadId={null} tab="selling" base="/design/v1/sell/messages" locked />;
}
