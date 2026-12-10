import type { Status } from "@/components/seller/seller-data";

const order: Status[] = ["active", "free", "sold"];
const label: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };
const color: Record<Status, string> = { active: "bg-(--w-brand)", free: "bg-(--w-free)", sold: "bg-zinc-300" };

// Where your listings are, in the v10 look: one thin stacked bar and a legend with counts and percents.
export function V10StatusBar({ counts }: { counts: Record<Status, number> }) {
  const total = order.reduce((n, s) => n + counts[s], 0);
  const parts = order.filter((s) => counts[s] > 0);
  return (
    <div>
      {total ? (
        <div role="img" aria-label={parts.map((s) => `${label[s]} ${counts[s]}`).join(", ")} className="flex h-2 gap-0.5 overflow-hidden rounded-full">
          {parts.map((s) => (
            <div key={s} title={`${label[s]}: ${counts[s]} of ${total}`} className={color[s]} style={{ flexGrow: counts[s] }} />
          ))}
        </div>
      ) : (
        <div className="h-2 rounded-full bg-zinc-100" />
      )}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-zinc-600">
        {order.map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-2 rounded-full ${color[s]}`} />
            {label[s]}
            <span className="font-medium tabular-nums text-zinc-900">{counts[s]}</span>
            {total ? <span className="tabular-nums text-zinc-400">{Math.round((counts[s] / total) * 100)}%</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
