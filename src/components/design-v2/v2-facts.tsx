import { spanLong, type MarketListing } from "../seller/seller-data";

// Design v2 listing facts: a ruled 2 x 2 grid (hairlines between cells, no tiles or icons) with a mono uppercase label
// over a bold value: Condition, Pickup (or Course for books, in mono), Payment and Listed. Same four facts as v1.
export function V2Facts({ item, now }: { item: MarketListing; now: number }) {
  const isBook = item.category === "books";
  const facts: { label: string; value: string; mono?: boolean }[] = [
    { label: "Condition", value: item.condition || "Not given" },
    isBook ? { label: "Course", value: item.where, mono: true } : { label: "Pickup", value: item.where },
    { label: "Payment", value: "Cash or Venmo" },
    { label: "Listed", value: `${spanLong(now - item.listedAt)} ago` },
  ];
  return (
    <dl className="grid grid-cols-2 border-t border-(--gg-line)">
      {facts.map((x, i) => (
        <div key={x.label} className={`border-b border-(--gg-line) py-3.5 ${i % 2 === 0 ? "border-r pr-4" : "pl-4"}`}>
          <dt className="gg-label">{x.label}</dt>
          <dd className={`mt-1 ${x.mono ? "gg-mono text-[14px] font-medium" : "text-[15px] font-semibold"}`}>{x.value}</dd>
        </div>
      ))}
    </dl>
  );
}
