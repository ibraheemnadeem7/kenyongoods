import { ArrowDown, CalendarX, Clock, Gavel } from "lucide-react";

import { nextStep, timeUntil, timeUntilLong } from "@/lib/market/price-schedule";
import { lowestOf, scheduleOf, type SellerListing } from "./seller-data";

// What happens next to one of your listings (Buy now): "↓ $33 in 16h", "Free in 3d", or for "Take it down" listings,
// "Comes down in 9d" once the price can't drop any further. Same look as the home page price chip.
// Auctions don't drop: their chip says when bidding ends.
// `small`: the compact version for the buying page's 4-column cards.
export function SellerPriceChip({ item, price, now, small = false }: { item: SellerListing; price: number; now: number; small?: boolean }) {
  const size = small ? "mt-1.5 px-2 py-0.5 text-[11px]" : "mt-2 px-2.5 py-1 text-[13px]";
  const iconSize = small ? "size-3" : "size-3.5";
  if (item.format === "auction") {
    return (
      <p className={`${size} inline-flex items-center gap-1 rounded-full bg-[#ede5ff] font-semibold tabular-nums text-[#5b21b6]`}>
        <span className="sr-only">Bidding ends in {timeUntilLong(item.endsAt, now)}</span>
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          <Gavel className={iconSize} strokeWidth={2.5} aria-hidden="true" /> Ends in {timeUntil(item.endsAt, now)}
        </span>
      </p>
    );
  }
  const remove = item.afterEnd === "remove";
  const lowest = lowestOf(item);
  // For "Take it down", the floor is the lowest price rather than the point where it goes free.
  const step = nextStep({ ...scheduleOf(item), floor: remove ? lowest - 1 : item.floor }, price, now);

  let icon = ArrowDown;
  let at = 0;
  let short = "";
  let long = "";
  if (step?.kind === "drop" && (!remove || step.price >= lowest)) {
    at = step.at;
    short = `$${step.price} in ${timeUntil(at, now)}`;
    long = `Drops to $${step.price} in ${timeUntilLong(at, now)}`;
  } else if (!remove && step?.kind === "free") {
    icon = Clock;
    at = step.at;
    short = `Free in ${timeUntil(at, now)}`;
    long = `Free in ${timeUntilLong(at, now)}`;
  } else if (remove) {
    icon = CalendarX;
    at = item.endsAt;
    short = `Comes down in ${timeUntil(at, now)}`;
    long = `Taken down in ${timeUntilLong(at, now)} if it hasn't sold`;
  } else return null;

  const Icon = icon;
  const muted = icon === CalendarX;
  return (
    <p className={`${size} inline-flex items-center gap-1 rounded-full font-semibold tabular-nums ${muted ? "bg-[#f3f1ee] text-[#3f3a4b]" : "bg-[#ede5ff] text-[#5b21b6]"}`}>
      <span className="sr-only">{long}</span>
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        <Icon className={iconSize} strokeWidth={2.5} aria-hidden="true" /> {short}
      </span>
    </p>
  );
}
