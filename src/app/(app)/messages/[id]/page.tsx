import { Inbox } from "@/components/v8/inbox";
import { tabOf } from "@/components/messages/inbox-tab";

// One conversation, next to the list on wider screens.
export default async function ThreadPage({ params, searchParams }: PageProps<"/messages/[id]">) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  return <Inbox threadId={id} tab={tabOf(tab)} />;
}
