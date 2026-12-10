import { V1Inbox } from "@/components/design-v1/messages/v1-inbox";
import { tabOf } from "@/components/messages/inbox-tab";

// Design v1: one conversation, next to the list on wider screens.
export default async function DesignV1ThreadPage({ params, searchParams }: PageProps<"/design/v1/messages/[id]">) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  return <V1Inbox threadId={id} tab={tabOf(tab)} />;
}
