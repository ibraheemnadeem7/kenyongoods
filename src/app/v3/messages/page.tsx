import { tabOf } from "@/components/messages/inbox-tab";
import { V10Inbox } from "@/components/v10/v10-inbox";

// /v3/messages (?tab=buying|selling): the inbox in the v10 look, no conversation open.
export default async function V3Messages({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const { tab } = await searchParams;
  return <V10Inbox threadId={null} tab={tabOf(tab)} />;
}
