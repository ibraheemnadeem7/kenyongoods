import { MapPin } from "lucide-react";

import { curveName, lowestOf, startOf, type Draft } from "./draft";
import { stepNames } from "./stepper";

// Step 4: how the card will look to buyers, plus a summary you can jump back into.
export function StepReview({ d, onEdit, editing = false }: { d: Draft; onEdit: (step: number) => void; editing?: boolean }) {
  const start = startOf(d);
  const floor = lowestOf(d);
  const rows: [string, string, number][] = [
    ["Photos", `${d.photos.length} added`, 0],
    ["Category", `${d.category ? d.category[0].toUpperCase() + d.category.slice(1) : ""} · ${d.condition}`, 1],
    [d.category === "books" ? "Course" : "Pickup", d.where, 1],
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
      <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">{editing ? "Check and save" : "Check and publish"}</h2>
      <p className="mt-1 text-[15px] text-[#5c566b]">This is how buyers will see it.</p>

      <div className="mt-6 grid gap-6 sm:grid-cols-[260px_1fr]">
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.09]">
          <div className="relative aspect-[4/3] border-b border-black/[0.06] bg-[#efece8]">
            {d.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob: preview
              <img src={d.photos[0].url} alt={`${d.title} photo`} className="absolute inset-0 size-full object-cover" />
            ) : null}
            {d.category === "books" && d.where ? (
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-semibold tracking-wide text-ink shadow-sm">{d.where}</span>
            ) : null}
          </div>
          <div className="p-4">
            <p className="line-clamp-2 text-[15px] font-medium leading-[1.3] text-ink">{d.title}</p>
            <p className="mt-1.5 flex items-baseline gap-2">
              <span className="text-[20px] font-semibold tabular-nums tracking-[-0.02em] text-ink">${start}</span>
              {d.format === "auction" ? <span className="text-[13px] text-[#5c566b]">starting bid</span> : null}
            </p>
            <p className="mt-1 text-[13px] text-[#3f3a4b]">{d.condition}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-[#5c566b]">
              {d.category === "books" ? null : (
                <>
                  <MapPin className="size-3" aria-hidden="true" />
                  {d.where} ·{" "}
                </>
              )}
              {editing ? "Your listing" : "Listed just now"}
            </p>
          </div>
        </div>

        <dl className="divide-y divide-black/[0.06] self-start rounded-2xl ring-1 ring-black/[0.09]">
          {rows.map(([k, v, step]) => (
            <div key={k} className="flex items-center gap-3 px-4 py-3">
              <dt className="w-20 shrink-0 text-[14px] text-[#5c566b]">{k}</dt>
              <dd className="min-w-0 flex-1 truncate text-[15px] text-ink">{v}</dd>
              <button
                type="button"
                onClick={() => onEdit(step)}
                aria-label={`Edit ${stepNames[step].toLowerCase()}`}
                className="text-[14px] font-medium text-plum outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum"
              >
                Edit
              </button>
            </div>
          ))}
          {d.description.trim() ? <p className="px-4 py-3 text-[14px] leading-relaxed text-[#3f3a4b]">{d.description}</p> : null}
        </dl>
      </div>
    </div>
  );
}
