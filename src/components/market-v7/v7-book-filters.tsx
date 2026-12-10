import type { Option } from "@/lib/market/book-subjects";

// Books tab only: a row of subjects, and once a subject is picked, a row of its classes.
// Each row scrolls sideways on phones. The picked chip is dark. Chips are 44px tall below md, 32px on desktop.
export function V7BookFilters({
  subjects,
  subject,
  onSubject,
  classes,
  course,
  onCourse,
  subjectLabel,
}: {
  subjects: Option[];
  subject: string | null;
  onSubject: (s: string | null) => void;
  classes: Option[];
  course: string | null;
  onCourse: (c: string | null) => void;
  subjectLabel: string;
}) {
  const total = subjects.reduce((n, s) => n + s.count, 0);
  return (
    <div className="mt-5 space-y-2.5">
      <FilterRow
        label="Subject"
        allLabel="All subjects"
        allCount={total}
        options={subjects}
        value={subject}
        onChange={onSubject}
      />
      {subject ? (
        <FilterRow
          label="Class"
          allLabel={`All ${subjectLabel}`}
          allCount={classes.reduce((n, c) => n + c.count, 0)}
          options={classes}
          value={course}
          onChange={onCourse}
        />
      ) : null}
    </div>
  );
}

function FilterRow({
  label,
  allLabel,
  allCount,
  options,
  value,
  onChange,
}: {
  label: string;
  allLabel: string;
  allCount: number;
  options: Option[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-start gap-3">
      {/* Same height as a chip, so the label lines up with the middle of the first row of chips. */}
      <span className="flex h-11 w-16 shrink-0 items-center text-[13px] font-medium text-[#5c566b] md:h-8">{label}</span>
      <div className="-mr-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pr-4 [scrollbar-width:none] sm:mr-0 sm:flex-wrap sm:overflow-visible sm:pr-0">
        <Chip on={value === null} onClick={() => onChange(null)} label={allLabel} count={allCount} />
        {options.map((o) => (
          <Chip key={o.key} on={value === o.key} onClick={() => onChange(o.key)} label={o.label} count={o.count} />
        ))}
      </div>
    </div>
  );
}

function Chip({ on, onClick, label, count }: { on: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 md:h-8 ${
        on ? "bg-ink font-medium text-white" : "bg-white text-ink ring-1 ring-black/10 hover:ring-black/30"
      }`}
    >
      {label}
      <span className={`tabular-nums ${on ? "text-white/70" : "text-[#5c566b]"}`}>{count}</span>
    </button>
  );
}
