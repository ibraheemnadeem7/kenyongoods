import { tabOf } from "@/components/messages/inbox-tab";
import { V10Inbox } from "@/components/v10/v10-inbox";

// /v2/messages/[id]: one conversation open in the v10 inbox.
export default async function V2Thread({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string | string[] }> }) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  return <V10Inbox threadId={id} tab={tabOf(tab)} />;
}
