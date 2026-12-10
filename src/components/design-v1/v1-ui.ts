// Design v1 (2026-10-30): the Depop-style redesign preview at /design/v1. Shared class strings so every v1 piece
// looks the same: Inter Tight (a free stand-in for Depop's GT America), black and white, square-cornered buttons,
// and Kenyon purple only for small details (Free, auction countdowns, links).

export const v1Font = "font-['Inter_Tight_Variable',system-ui,sans-serif]";

export const v1Ink = "text-[#111111]";
export const v1Muted = "text-[#707070]";
export const v1Purple = "text-[#6D28D9]";

const button =
  "flex h-12 w-full items-center justify-center gap-2 rounded-[4px] px-5 text-[15px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 disabled:opacity-50";
export const v1Primary = `${button} bg-[#111111] text-white hover:bg-[#333333]`;
export const v1Secondary = `${button} border border-[#111111] bg-white text-[#111111] hover:bg-[#f5f5f5]`;

export const v1Divider = "border-t border-[#e6e6e6]";
export const v1Chip = "inline-flex items-center gap-1.5 rounded-full bg-[#f3f3f3] px-3 py-1.5 text-[13px] font-medium text-[#444444]";
