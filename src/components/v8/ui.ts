// Class names shared by the v8 screens (docs/theme-spec-v8.md sections 3, 5.15 and 5.16). Strings only, so every
// component stays one file and the look is defined in one place.

const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink";

export const ui = {
  // Buttons (5.16)
  primaryBar: `flex h-14 w-full items-center justify-center gap-2 rounded-km-input bg-km-button px-6 text-[18px] font-medium text-white transition-colors hover:bg-km-button-hover disabled:opacity-40 disabled:hover:bg-km-button ${focus}`,
  primaryPill: `inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-km-button px-5 text-[16px] font-medium text-white transition-colors hover:bg-km-button-hover disabled:opacity-40 disabled:hover:bg-km-button sm:h-10 ${focus}`,
  secondaryPill: `inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-km-fill px-5 text-[16px] font-medium text-km-ink transition-colors hover:bg-km-fill-strong disabled:opacity-40 disabled:hover:bg-km-fill sm:h-10 ${focus}`,
  destructivePill: `inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-km-fill px-5 text-[16px] font-medium text-km-red transition-colors hover:bg-km-fill-strong sm:h-10 ${focus}`,
  iconCircle: `inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-km-fill text-km-ink transition-colors hover:bg-km-fill-strong disabled:opacity-40 sm:size-10 ${focus}`,
  textLink: `rounded-sm font-medium text-km-ink underline-offset-4 hover:underline ${focus}`,
  backLink: `inline-flex h-11 items-center gap-2 rounded-full pr-2 text-[16px] font-medium text-km-ink underline-offset-4 hover:underline ${focus}`,

  // Type (3)
  hero: "font-km-display text-[30px] font-bold leading-9 tracking-[-0.02em] text-km-ink sm:text-[36px] sm:leading-10",
  h1: "font-km-display text-[28px] font-bold leading-9 tracking-[-0.02em] text-km-ink sm:text-[32px]",
  h2: "font-km-display text-[22px] font-bold leading-7 tracking-[-0.01em] text-km-ink sm:text-[24px]",
  h3: "font-km-display text-[20px] font-bold leading-6 tracking-[-0.01em] text-km-ink",
  sub: "text-[14px] leading-5 text-km-text-2",
  meta: "text-[14px] leading-5 text-km-text-3",

  // Inputs (5.15)
  label: "block text-[16px] font-medium text-km-ink",
  input: `mt-1.5 block h-12 w-full rounded-km-input bg-km-fill px-4 text-[16px] text-km-ink placeholder:text-km-text-3 outline-none focus-visible:outline-2 focus-visible:outline-km-ink aria-[invalid=true]:outline-2 aria-[invalid=true]:outline-km-red`,
  textarea: `mt-1.5 block w-full resize-y rounded-km-input bg-km-fill px-4 py-3 text-[16px] leading-6 text-km-ink placeholder:text-km-text-3 outline-none focus-visible:outline-2 focus-visible:outline-km-ink aria-[invalid=true]:outline-2 aria-[invalid=true]:outline-km-red`,
  hint: "mt-1.5 flex justify-between gap-3 text-[14px] leading-5 text-km-text-3",

  // Rows and boxes (5.12, 5.14)
  rows: "divide-y divide-km-line",
  row: "flex min-h-14 items-center gap-4 py-3",
  box: "rounded-km-panel border border-km-line",
  divider: "border-t-2 border-km-line",
  tag: "inline-flex h-6 items-center gap-1 rounded-km-badge bg-km-fill px-2 text-[14px] text-km-text-2",
  error: "text-[14px] font-medium text-km-red",
  page: "mx-auto w-full max-w-[1920px] px-4 sm:px-10",
} as const;
