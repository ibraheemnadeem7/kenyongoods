// Class names shared by the v9 preview screens (tokens in src/app/v9/v9.css). Strings only, so the look is set in
// one place and each component stays one file.

const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--w-cta)";

export const w = {
  focus,
  // Section title ("Everyone's Stocking Up" on Weee)
  h2: "text-[20px] font-semibold leading-7 tracking-[-0.01em] text-(--w-ink) sm:text-[22px]",
  // The outlined "More >" pill on the right of a section
  morePill: `inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-(--w-line) bg-white pl-3.5 pr-2.5 text-[15px] font-semibold text-(--w-link) transition-colors hover:border-(--w-link) hover:bg-(--w-tint) ${focus}`,
  // The one big rounded button ("Add to cart" on Weee)
  cta: `flex h-14 w-full items-center justify-center gap-2 rounded-full bg-(--w-cta) px-6 text-[18px] font-semibold text-white transition-colors hover:bg-(--w-cta-hover) disabled:opacity-40 ${focus}`,
  // White circle buttons floating on photos and next to the pop-up
  floatCircle: `flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-(--w-ink) shadow-(--w-shadow) transition-colors hover:bg-(--w-tile) ${focus}`,
  chip: `inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[14px] font-semibold transition-colors ${focus}`,
  chipOn: "border-(--w-brand) bg-(--w-brand) text-white",
  chipOff: "border-(--w-line) bg-white text-(--w-ink-2) hover:border-(--w-muted)",
  // Small caps tags ("1K+ SOLD", "FRESHNESS GUARANTEE")
  capsTag: "inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-semibold uppercase tracking-[0.04em]",
  grid: "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6",
} as const;
