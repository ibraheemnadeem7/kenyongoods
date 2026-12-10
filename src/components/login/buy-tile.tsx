import { listings } from "@/lib/market/listings";
import { V7ListingImage } from "../market-v7/v7-listing-image";

const chair = listings.find((l) => l.id === "f3")!; // Desk chair, $35

// "Buy": the word, then one big photo of something for sale with its price on it.
export function BuyTile() {
  return (
    <div className="flex flex-col rounded-3xl bg-white p-4 ring-1 ring-black/[0.09] sm:p-6">
      <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em] text-ink sm:text-[56px]">Buy</h2>
      <div className="relative mt-4 aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-[#efece8] sm:mt-6">
        <V7ListingImage item={chair} />
        <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 text-[16px] font-semibold tabular-nums text-ink shadow-sm sm:text-[20px]">
          ${chair.price}
        </span>
      </div>
    </div>
  );
}
