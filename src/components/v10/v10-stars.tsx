// Five stars up to `value`, amber on light grey. Decorative: pair it with the number.
export function V10Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center" style={{ fontSize: size, lineHeight: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? "text-amber-400" : "text-zinc-200"}>
          ★
        </span>
      ))}
    </span>
  );
}
