import type { Status } from "../seller-data";
import { statusColor, statusLabel, statusOrder } from "./status-colors";

// Where your listings are: one stacked bar (For sale / Free / Sold) with a labeled legend under it.
export function StatusBar({ counts }: { counts: Record<Status, number> }) {
  const total = statusOrder.reduce((n, s) => n + counts[s], 0);
  const parts = statusOrder.filter((s) => counts[s] > 0);

  return (
    <div>
      {total ? (
        <div className="flex h-4 gap-[2px] overflow-hidden rounded-[4px]" role="img" aria-label={parts.map((s) => `${statusLabel[s]} ${counts[s]}`).join(", ")}>
          {parts.map((s) => (
            <div
              key={s}
              title={`${statusLabel[s]}: ${counts[s]} of ${total}`}
              className="h-full transition-opacity hover:opacity-80"
              style={{ flexGrow: counts[s], backgroundColor: statusColor[s] }}
            />
          ))}
        </div>
      ) : (
        <div className="h-4 rounded-[4px] bg-[#f3f1ee]" />
      )}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-[#3f3a4b]">
        {statusOrder.map((s) => (
          <li key={s} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: statusColor[s] }} aria-hidden="true" />
            {statusLabel[s]}
            <span className="font-semibold tabular-nums text-ink">{counts[s]}</span>
            {total ? <span className="tabular-nums text-[#5c566b]">{Math.round((counts[s] / total) * 100)}%</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
