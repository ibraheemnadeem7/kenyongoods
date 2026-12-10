import type { Thread } from "@/components/market/thread-types";

// The place-in-line tag in the v10 look. Sellers: "#1 · Desk lamp" (who messaged first about which item). Buyers:
// "You're #2 in line". #1 is filled purple; the rest are outlined. `title` is the item, left out where the item is
// already shown next to it.
export function V10LineTag({ thread, title }: { thread: Thread; title?: string }) {
  if (!thread.place) return null;
  const first = thread.place === 1;
  const text = thread.role === "selling" ? `#${thread.place}${title ? ` · ${title}` : ""}` : `You're #${thread.place} in line`;
  const said =
    thread.role === "selling"
      ? `Number ${thread.place} in line${title ? ` for ${title}` : ""}${first ? ", messaged first" : ""}.`
      : `You're number ${thread.place} in line for this item.`;
  return (
    <span
      className={`inline-flex h-5 max-w-full items-center truncate rounded-md px-1.5 text-[11px] font-medium ${first ? "bg-(--w-brand) text-white" : "border border-(--w-tint-strong) bg-(--w-tint) text-(--w-brand)"}`}
      title={said}
    >
      <span aria-hidden="true" className="truncate">
        {text}
      </span>
      <span className="sr-only">{said}</span>
    </span>
  );
}
