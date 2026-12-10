// A listing card's shape in gray while data loads (docs/theme-spec-v8.md 5.18).
export function CardSkeleton() {
  return (
    <div aria-hidden="true" className="motion-safe:animate-[km-pulse_1.2s_ease-in-out_infinite]">
      <div className="aspect-square rounded-km-photo bg-km-skeleton" />
      <div className="mt-3 flex items-center gap-3">
        <div className="h-3 w-3/5 rounded-full bg-km-skeleton" />
        <div className="ml-auto size-5 rounded-full bg-km-skeleton" />
      </div>
      <div className="mt-2.5 h-3 w-2/5 rounded-full bg-km-skeleton" />
    </div>
  );
}
