import Link from "next/link";

// The black "Sell something" card, to the right of the three sections on the buying page (decided 2026-11-07).
export function Hero() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-km-panel bg-km-button px-6 py-5">
      <div className="min-w-0 flex-1">
        <h2 className="font-km-display text-[20px] font-bold leading-6 text-white">Sell something</h2>
        <p className="mt-1 text-[14px] leading-5 text-white/80">Add a photo. AI fills in the rest.</p>
      </div>
      <Link
        href="/sell/new"
        className="inline-flex h-11 shrink-0 items-center rounded-full bg-white px-4 text-[16px] font-medium text-km-ink outline-none transition-colors hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-10"
      >
        New listing
      </Link>
    </div>
  );
}
