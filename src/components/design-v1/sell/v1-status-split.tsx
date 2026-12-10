import type { Status } from "../../seller/seller-data";

// Design v1 dashboard colors per status: green for sale (the dashboard's color), purple free, black sold. Every color also has a
// text label next to it, so nothing depends on color alone.
export const v1StatusColor: Record<Status, string> = { active: "#1b6b43", free: "#6D28D9", sold: "#111111" };
const label: Record<Status, string> = { active: "For sale", free: "Free", sold: "Sold" };
const order: Status[] = ["active", "free", "sold"];

// Where your listings are: one rounded stacked bar, then three columns with the count and share of each status.
export function V1StatusSplit({ counts }: { counts: Record<Status, number> }) {
  const total = order.reduce((n, s) => n + counts[s], 0);
  const parts = order.filter((s) => counts[s] > 0);
  return (
    <div>
      {total ? (
        <div className="flex h-3 gap-1 overflow-hidden rounded-full" role="img" aria-label={parts.map((s) => `${label[s]} ${counts[s]}`).join(", ")}>
          {parts.map((s) => (
            <div key={s} title={`${label[s]}: ${counts[s]} of ${total}`} className="h-full rounded-full" style={{ flexGrow: counts[s], backgroundColor: v1StatusColor[s] }} />
          ))}
        </div>
      ) : (
        <div className="h-3 rounded-full bg-[#f0f0f0]" />
      )}
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {order.map((s) => (
          <div key={s}>
            <dt className="flex items-center gap-1.5 text-[13px] font-medium text-[#707070]">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: v1StatusColor[s] }} aria-hidden="true" />
              {label[s]}
            </dt>
            <dd className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-[24px] font-bold tabular-nums">{counts[s]}</span>
              {total ? <span className="text-[13px] tabular-nums text-[#a3a3a3]">{Math.round((counts[s] / total) * 100)}%</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
