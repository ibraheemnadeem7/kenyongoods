import { curveName, lowestOf, startOf, type Draft } from "@/components/seller/new/draft";
import { coverOf } from "@/components/seller/seller-data";
import { ListingPhoto } from "@/components/v8/listing-photo";

import { v } from "./v10-ui";

const stepNames = ["Photos", "Details", "Price", "Review"];

// Step 4 of a listing in the v10 look: the card as buyers will see it, next to summary rows that each jump back to
// their step.
export function V10FormReview({ d, onEdit, editing = false }: { d: Draft; onEdit: (step: number) => void; editing?: boolean }) {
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
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">{editing ? "Check and save" : "Check and publish"}</h2>
      <p className="mt-1 text-sm text-zinc-500">This is how buyers will see it.</p>

      <div className="mt-5 grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="w-full max-w-[220px] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs sm:max-w-none">
          <div className="relative aspect-square bg-zinc-100">
            {d.photos[0]?.stored ? (
              <ListingPhoto {...coverOf({ photos: [d.photos[0].stored] })} title={d.title} category={d.category ?? "furniture"} sizes="200px" />
            ) : d.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- a local blob: preview
              <img src={d.photos[0].url} alt={`${d.title} photo`} className="size-full object-cover" />
            ) : null}
            {d.format === "auction" ? <span className={`${v.badge} absolute left-2 top-2`}>Auction</span> : null}
          </div>
          <div className="p-3">
            <p className="truncate text-sm font-medium text-zinc-900">{d.title}</p>
            <p className="text-[13px] text-zinc-500">{d.where}</p>
            <p className="mt-1.5 text-sm font-semibold tabular-nums text-zinc-900">${start}</p>
          </div>
        </div>

        <div>
          <dl className="divide-y divide-zinc-200 rounded-lg border border-zinc-200">
            {rows.map(([k, val, step]) => (
              <div key={k} className="flex items-center gap-4 px-3.5 py-2.5">
                <dt className="w-20 shrink-0 text-[13px] text-zinc-500">{k}</dt>
                <dd className="min-w-0 flex-1 text-sm text-zinc-900">{val}</dd>
                <button type="button" onClick={() => onEdit(step)} aria-label={`Edit ${stepNames[step].toLowerCase()}`} className={`${v.btn} ${v.ghost} h-7 px-2 text-[13px]`}>
                  Edit
                </button>
              </div>
            ))}
          </dl>
          {d.description.trim() ? <p className="mt-3 whitespace-pre-line text-sm text-zinc-600">{d.description}</p> : null}
        </div>
      </div>
    </div>
  );
}
