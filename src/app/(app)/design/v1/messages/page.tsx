import { V1Inbox } from "@/components/design-v1/messages/v1-inbox";
import { tabOf } from "@/components/messages/inbox-tab";

// Design v1: all your conversations. ?tab=buying or ?tab=selling narrows the list.
export default async function DesignV1MessagesPage({ searchParams }: PageProps<"/design/v1/messages">) {
  const { tab } = await searchParams;
  return <V1Inbox threadId={null} tab={tabOf(tab)} />;
}
