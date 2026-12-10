import { BuyTile } from "./buy-tile";
import { SellTile } from "./sell-tile";

// One account does both: two big tiles, one picture each, almost no words.
export function BothSides() {
  return (
    <section aria-label="One account to buy and sell" className="flex flex-col lg:self-center">
      <p className="text-[14px] font-medium text-[#5c566b]">One account does both</p>
      <div className="mt-3 grid flex-1 grid-cols-2 gap-3 sm:gap-5">
        <BuyTile />
        <SellTile />
      </div>
    </section>
  );
}
