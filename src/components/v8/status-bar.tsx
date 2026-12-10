import type { Status } from "@/components/seller/seller-data";

const order: Status[] = ["active", "free", "sold"];
const label: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };
const color: Record<Status, string> = { active: "bg-km-ink", free: "bg-km-green", sold: "bg-[#a6a6a6]" };

// Where your listings are: one 12px round-ended stacked bar and a legend with counts and percents.
export function StatusBar({ counts }: { counts: Record<Status, number> }) {
  const total = order.reduce((n, s) => n + counts[s], 0);
  const parts = order.filter((s) => counts[s] > 0);
  return (
    <div>
      {total ? (
        <div role="img" aria-label={parts.map((s) => `${label[s]} ${counts[s]}`).join(", ")} className="flex h-3 gap-0.5 overflow-hidden rounded-full">
          {parts.map((s) => (
            <div key={s} title={`${label[s]}: ${counts[s]} of ${total}`} className={color[s]} style={{ flexGrow: counts[s] }} />
          ))}
        </div>
      ) : (
        <div className="h-3 rounded-full bg-km-fill" />
      )}
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
        {order.map((s) => (
          <li key={s} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-2.5 rounded-full ${color[s]}`} />
            {label[s]}
            <span className="font-medium tabular-nums">{counts[s]}</span>
            {total ? <span className="tabular-nums text-km-text-3">{Math.round((counts[s] / total) * 100)}%</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
