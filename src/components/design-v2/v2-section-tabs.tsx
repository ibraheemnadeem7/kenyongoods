import { v2Focus } from "./v2-ui";

export type V2Section = "all" | "room" | "books" | "free";

const tabs: { key: V2Section; label: string }[] = [
  { key: "all", label: "All" },
  { key: "room", label: "Dorm & More" },
  { key: "books", label: "Books" },
  { key: "free", label: "Free" },
];

// Design v2 section tabs (replace v1's colored section buttons): text tabs with a 2px purple underline on the active
// one. All shows everything; Dorm & More is every category but books. Tapping the active tab again also goes back to
// All, as in v1. Free carries a small green dot instead of a filled pill.
export function V2SectionTabs({ active, onPick }: { active: V2Section; onPick: (s: V2Section) => void }) {
  return (
    <nav aria-label="Sections" className="-mb-px flex gap-5 sm:gap-7">
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <button
            key={t.key}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(t.key)}
            className={`relative inline-flex h-11 items-center whitespace-nowrap text-[15px] sm:h-[52px] sm:text-[16px] ${v2Focus} ${
              on
                ? "font-semibold text-(--gg-ink) after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-(--gg-brand)"
                : "font-medium text-(--gg-ink-2) hover:text-(--gg-ink)"
            }`}
          >
            {t.key === "free" ? <span className="mr-2 size-[7px] rounded-full bg-(--gg-free)" aria-hidden="true" /> : null}
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}
