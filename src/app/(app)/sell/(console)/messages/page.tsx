import { Inbox } from "@/components/v8/inbox";

export const metadata = { title: "Messages · KenyonGoods" };

// Messages from buyers, inside the seller console (sidebar on the left).
export default function SellerMessagesPage() {
  return <Inbox threadId={null} tab="selling" base="/sell/messages" locked />;
}
