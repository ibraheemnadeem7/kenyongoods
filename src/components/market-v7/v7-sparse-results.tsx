import { Bell } from "lucide-react";

import type { Option } from "@/lib/market/book-subjects";

// Shown under the results when a class filter finds fewer than 4 books:
// the other classes in the same subject, and a way to hear about new copies.
export function V7SparseResults({
  course,
  others,
  onCourse,
}: {
  course: string;
  others: Option[]; // other classes in the same subject
  onCourse: (c: string) => void;
}) {
  return (
    <section aria-labelledby="sparse-title" className="mt-12 rounded-2xl bg-[#f7f6f4] p-5 sm:p-6">
      <h2 id="sparse-title" className="text-[17px] font-semibold tracking-[-0.02em] text-ink">
        Nothing else for {course} yet
      </h2>

      {others.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[14px] text-[#5c566b]">Other classes in this subject:</span>
          {others.map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={() => {
                onCourse(o.key);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] text-ink ring-1 ring-black/10 outline-none hover:ring-black/30 focus-visible:ring-2 focus-visible:ring-plum md:h-8"
            >
              {o.label}
              <span className="tabular-nums text-[#5c566b]">{o.count}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* TODO(notifications): placeholder, does nothing yet. When built, this must stay opt-in:
          the student clicks it themselves, it saves one saved_searches row for this course, and they can turn it off.
          Never subscribe anyone automatically (docs/mvp.md, opt-in-only notifications). */}
      <button
        type="button"
        className="mt-4 flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium text-white outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2"
      >
        <Bell className="size-4" aria-hidden="true" />
        Notify me when one is listed
      </button>
    </section>
  );
}
