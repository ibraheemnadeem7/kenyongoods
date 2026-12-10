// The one badge on a card's photo (docs/theme-spec-v8.md 5.7), like Uber Eats' "24% off": green "Free" for an
// item that is free now, red "14% off" once the price has come down from where it started, black "Auction".
export function ListingBadge({ free, auction, start, price }: { free: boolean; auction: boolean; start: number; price: number }) {
  const base = "absolute left-2 top-2 inline-flex h-7 items-center rounded-km-badge px-2 text-[14px] font-medium leading-none text-white";
  if (free) return <span className={`${base} bg-km-green`}>Free</span>;
  if (auction) return <span className={`${base} bg-km-button`}>Auction</span>;
  const off = start > price ? Math.round(((start - price) / start) * 100) : 0;
  return off >= 1 ? <span className={`${base} bg-km-red`}>{off}% off</span> : null;
}
