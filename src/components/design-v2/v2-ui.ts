// Design v2 (2026-10-31): shared class strings so every v2 piece looks the same. Colors come from the --gg-* tokens in
// src/app/design/v2/v2.css (the "Gambier Goods v2" design system). Warm paper ground, white sheets with hairlines,
// one purple for actions, green only for Free, Instrument Sans with IBM Plex Mono for data.

export const v2Focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--gg-brand)";

const base = `inline-flex items-center justify-center gap-2 rounded-[8px] font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${v2Focus}`;
const kinds = {
  primary: "bg-(--gg-brand) text-white hover:bg-(--gg-brand-hover)",
  secondary: "bg-(--gg-surface) text-(--gg-ink) shadow-[inset_0_0_0_1px_var(--gg-control)] hover:bg-(--gg-paper) hover:shadow-[inset_0_0_0_1px_var(--gg-ink)]",
  quiet: "text-(--gg-ink-2) hover:bg-(--gg-sunken) hover:text-(--gg-ink)",
};
const sizes = { md: "h-12 px-5 text-[15px]", sm: "h-9 px-3.5 text-[14px]" };

// One primary per view (Message to buy, Place bid, New listing); secondary beside it; quiet for Cancel.
export const v2Button = (kind: keyof typeof kinds = "primary", size: keyof typeof sizes = "md", block = false) =>
  `${base} ${kinds[kind]} ${sizes[size]} ${block ? "flex w-full" : ""}`;

// Segmented control: a sunken track with the picked option raised.
export const v2Track = "inline-flex gap-0.5 rounded-[8px] bg-(--gg-sunken) p-[3px]";
export const v2Segment = (on: boolean) =>
  `inline-flex h-[34px] items-center gap-1.5 rounded-[6px] px-3.5 text-[14px] transition-colors ${v2Focus} ${
    on ? "bg-(--gg-surface) font-semibold text-(--gg-ink) shadow-(--gg-shadow-sm)" : "font-medium text-(--gg-ink-2) hover:text-(--gg-ink)"
  }`;

// White sheet on paper: panels, the seller list.
export const v2Sheet = "rounded-[12px] border border-(--gg-line) bg-(--gg-surface)";

// Small uppercase mono tags (Auction, Yours, plan names). Free is bigger and green.
export const v2Tag = "inline-flex h-[22px] items-center gap-1 rounded-[4px] px-[7px] font-(family-name:--gg-mono) text-[11px] font-medium uppercase tracking-[0.06em]";
export const v2FreeTag = "inline-flex h-[26px] items-center rounded-[4px] bg-(--gg-free) px-[9px] font-(family-name:--gg-mono) text-[12px] font-medium uppercase tracking-[0.06em] text-white";

// Inline text link.
export const v2Link = `font-semibold text-(--gg-ink) underline underline-offset-4 hover:text-(--gg-brand-ink) ${v2Focus}`;
