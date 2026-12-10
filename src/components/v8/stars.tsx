// Five filled black stars up to `value` (docs/theme-spec-v8.md 5.17). Decorative: pair it with the number.
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center" style={{ fontSize: size, lineHeight: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? "text-km-ink" : "text-km-fill-strong"}>
          ★
        </span>
      ))}
    </span>
  );
}
