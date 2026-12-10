// One choice in a dropdown or form (docs/theme-spec-v8.md 5.14): label on the left, an optional count, and a
// square checkbox or a round radio on the right. The whole row is the button.
export function CheckRow({
  label,
  count,
  on,
  onClick,
  kind = "checkbox",
}: {
  label: string;
  count?: number;
  on: boolean;
  onClick: () => void;
  kind?: "checkbox" | "radio";
}) {
  return (
    <button
      type="button"
      role={kind === "radio" ? "menuitemradio" : "menuitemcheckbox"}
      aria-checked={on}
      onClick={onClick}
      className="flex min-h-11 w-full items-center gap-3 rounded-km-input px-3 text-left text-[16px] text-km-ink outline-none hover:bg-km-fill focus-visible:bg-km-fill"
    >
      <span className="flex-1">{label}</span>
      {count !== undefined ? <span className="text-[14px] tabular-nums text-km-text-3">{count}</span> : null}
      {kind === "radio" ? (
        <span aria-hidden="true" className={`size-[22px] shrink-0 rounded-full border-km-ink ${on ? "border-[6px]" : "border-2 border-km-icon-muted"}`} />
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-[22px] shrink-0 items-center justify-center border-2 ${on ? "border-km-ink bg-km-ink" : "border-km-icon-muted"}`}
        >
          {on ? (
            <svg viewBox="0 0 16 16" className="size-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 8.5l3.2 3L13 4.5" />
            </svg>
          ) : null}
        </span>
      )}
    </button>
  );
}
