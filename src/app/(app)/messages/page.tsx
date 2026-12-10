import { Inbox } from "@/components/v8/inbox";
import { tabOf } from "@/components/messages/inbox-tab";

// All your conversations. ?tab=buying or ?tab=selling narrows the list.
export default async function MessagesPage({ searchParams }: PageProps<"/messages">) {
  const { tab } = await searchParams;
  return <Inbox threadId={null} tab={tabOf(tab)} />;
}
