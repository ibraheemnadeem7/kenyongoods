// One number on the dashboard (docs/theme-spec-v8.md section 6, /sell/dashboard): gray tile, label, big value, note.
export function StatTile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-km-panel bg-km-fill p-5">
      <dt className="text-[14px] text-km-text-3">{label}</dt>
      <dd className="mt-1 font-km-display text-[28px] font-bold leading-8 tabular-nums">{value}</dd>
      <dd className="mt-1 text-[14px] text-km-text-3">{note}</dd>
    </div>
  );
}
