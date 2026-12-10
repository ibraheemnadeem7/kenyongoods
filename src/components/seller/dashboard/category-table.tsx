import type { SellerStats } from "../seller-stats";

const name = (c: string) => c[0].toUpperCase() + c.slice(1);

// Listings, views and money by category, most-viewed first.
export function CategoryTable({ rows }: { rows: SellerStats["byCategory"] }) {
  return (
    <table className="w-full text-left text-[14px]">
      <thead>
        <tr className="text-[13px] text-[#5c566b]">
          <th scope="col" className="pb-2 font-medium">Category</th>
          <th scope="col" className="pb-2 text-right font-medium">Listings</th>
          <th scope="col" className="pb-2 text-right font-medium">Views</th>
          <th scope="col" className="pb-2 text-right font-medium">Earned</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.category} className="border-t border-black/[0.06]">
            <th scope="row" className="py-2.5 font-medium text-ink">{name(r.category)}</th>
            <td className="py-2.5 text-right tabular-nums text-ink">{r.listings}</td>
            <td className="py-2.5 text-right tabular-nums text-ink">{r.views}</td>
            <td className="py-2.5 text-right tabular-nums text-ink">${r.earned}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
