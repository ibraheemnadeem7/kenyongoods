import { Bell } from "lucide-react";

import type { Option } from "@/lib/market/book-subjects";

// Under a class filter with fewer than 4 books (docs/feature-inventory.md 4.1): the other classes in the same
// subject, and "Notify me when one is listed".
export function SparseResults({ course, others, onCourse }: { course: string; others: Option[]; onCourse: (c: string) => void }) {
  const pill =
    "inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-4 text-[16px] font-medium text-km-ink outline-none transition-colors hover:bg-km-fill-strong focus-visible:outline-2 focus-visible:outline-km-ink sm:h-9";
  return (
    <section aria-labelledby="sparse-h" className="mt-12 rounded-km-panel bg-km-fill p-6">
      <h2 id="sparse-h" className="font-km-display text-[20px] font-bold leading-6 text-km-ink">
        Nothing else for {course} yet
      </h2>
      {others.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[14px] text-km-text-2">Other classes in this subject:</span>
          {others.map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => {
                onCourse(o.key);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={pill}
            >
              {o.label}
              <span className="tabular-nums text-km-text-3">{o.count}</span>
            </button>
          ))}
        </div>
      ) : null}
      {/* TODO(notifications): placeholder, does nothing yet. When built it must stay opt-in: the student clicks it,
          it saves one saved_searches row for this course, and they can turn it off (docs/mvp.md 4.3). */}
      <button
        type="button"
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-km-button px-4 text-[16px] font-medium text-white outline-none transition-colors hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:h-10"
      >
        <Bell className="size-4" aria-hidden="true" />
        Notify me when one is listed
      </button>
    </section>
  );
}
