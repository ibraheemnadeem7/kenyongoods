// Shared class names for the v10 look (2026-12-09, docs/decisions.md): plain and neutral, after the shadcn/ui
// blocks (ui.shadcn.com/blocks, "new-york" style). White page, zinc greys, thin borders, small radius, Inter,
// 14px body text, one Kenyon purple primary button (purple since 2026-12-09, was near-black).
export const v = {
  font: { fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif", fontFeatureSettings: "'cv11'" },
  focus: "outline-none focus-visible:ring-[3px] focus-visible:ring-zinc-400/50",
  btn: "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-zinc-400/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  primary: "bg-(--w-brand) text-white shadow-xs hover:bg-(--w-brand-ink)",
  outline: "border border-zinc-200 bg-white text-zinc-900 shadow-xs hover:bg-zinc-100",
  ghost: "text-zinc-900 hover:bg-zinc-100",
  md: "h-9 px-4",
  sm: "h-8 px-3 text-[13px]",
  input:
    "h-9 w-full min-w-0 rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-xs outline-none placeholder:text-zinc-400 focus-visible:border-zinc-400 focus-visible:ring-[3px] focus-visible:ring-zinc-300/60 [&::-webkit-search-cancel-button]:hidden",
  card: "rounded-xl border border-zinc-200 bg-white shadow-xs",
  badge: "inline-flex shrink-0 items-center rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium leading-4 text-zinc-600",
  muted: "text-zinc-500",
};
