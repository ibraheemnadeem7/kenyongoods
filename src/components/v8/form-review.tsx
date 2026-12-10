import { curveName, lowestOf, startOf, type Draft } from "@/components/seller/new/draft";

import { ui } from "./ui";

const stepNames = ["Photos", "Details", "Price", "Review"];

// Step 4 (docs/feature-inventory.md 4.4): the card as buyers will see it, next to summary rows that each jump
// back to their step.
export function FormReview({ d, onEdit, editing = false }: { d: Draft; onEdit: (step: number) => void; editing?: boolean }) {
  const start = startOf(d);
  const floor = lowestOf(d);
  const book = d.category === "books";
  const rows: [string, string, number][] = [
    ["Photos", `${d.photos.length} added`, 0],
    ["Category", `${d.category ? d.category[0].toUpperCase() + d.category.slice(1) : ""} · ${d.condition ?? ""}`, 1],
    [book ? "Course" : "Pickup", d.where, 1],
    ...(d.format === "auction"
      ? ([
          ["Price", `Auction, starting bid $${start}`, 2],
          ["Plan", `Bidding for ${d.days} days, then ${d.endAction === "free" ? "free" : "taken down"} if nobody bids`, 2],
        ] as [string, string, number][])
      : ([
          ["Price", `$${start}${floor ? `, lowest $${floor}` : ""}`, 2],
          ["Plan", `${curveName(d.curve)}, ${d.endAction === "free" ? "free" : "taken down"} after ${d.days} days`, 2],
        ] as [string, string, number][])),
  ];

  return (
    <div>
      <h2 className={ui.h2}>{editing ? "Check and save" : "Check and publish"}</h2>
      <p className={`mt-1 ${ui.sub}`}>This is how buyers will see it.</p>

      <div className="mt-6 grid gap-8 sm:grid-cols-[220px_minmax(0,1fr)]">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-km-photo bg-km-fill">
            {d.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- a local blob: preview
              <img src={d.photos[0].url} alt={`${d.title} photo`} className="size-full object-cover" />
            ) : null}
            {d.format === "auction" ? <span className="absolute left-2 top-2 inline-flex h-6 items-center rounded-km-badge bg-km-button px-2 text-[12px] font-medium text-white">Auction</span> : null}
          </div>
          <p className="mt-2 truncate text-[16px] font-medium">{d.title}</p>
          <p className="text-[16px]">
            <span className="font-medium tabular-nums">${start}</span>
            <span className="text-[14px] text-km-text-3"> · {d.where}</span>
          </p>
          <p className={ui.meta}>{editing ? "Your listing" : "Listed just now"}</p>
        </div>

        <div>
          <dl className={`${ui.rows} border-b border-km-line`}>
            {rows.map(([k, v, step]) => (
              <div key={k} className="flex min-h-14 items-center gap-4 py-2">
                <dt className="w-24 shrink-0 text-[14px] text-km-text-3">{k}</dt>
                <dd className="min-w-0 flex-1 text-[16px]">{v}</dd>
                <button type="button" onClick={() => onEdit(step)} aria-label={`Edit ${stepNames[step].toLowerCase()}`} className={`h-11 text-[16px] ${ui.textLink}`}>
                  Edit
                </button>
              </div>
            ))}
          </dl>
          {d.description.trim() ? <p className="mt-4 whitespace-pre-line text-[16px] text-km-text-2">{d.description}</p> : null}
        </div>
      </div>
    </div>
  );
}
