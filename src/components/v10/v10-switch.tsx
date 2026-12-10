// An on/off switch, after shadcn's: purple when on, light grey when off.
export function V10Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full shadow-xs outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-zinc-400/50 ${on ? "bg-(--w-brand)" : "bg-zinc-200"}`}
    >
      <span className={`size-4 rounded-full bg-white shadow-sm transition-transform ${on ? "translate-x-[18px]" : "translate-x-0.5"}`} />
    </button>
  );
}
