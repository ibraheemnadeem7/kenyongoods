// An on/off switch: black when on, gray when off.
export function ToggleSwitch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink ${on ? "bg-km-ink" : "bg-km-fill-strong"}`}
    >
      <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow-km-thumb transition-[left] ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
