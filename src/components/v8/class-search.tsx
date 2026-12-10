"use client";

import { Search } from "lucide-react";
import { useId, useState } from "react";

import { subjectName } from "@/lib/market/book-subjects";
import { searchCourses } from "@/lib/market/class-search";
import { courses, term } from "@/lib/market/courses-spring27";

// Type-ahead for finding a class (Books): searches the Spring 2027 list by code, department or title.
// Arrow keys move through the matches, Enter adds, Escape closes. Classes already added are marked.
export function ClassSearch({
  picked = [],
  full = false,
  onAdd,
  placeholder = "Add a class: ECON 102, Calculus, Spanish…",
}: {
  picked?: string[];
  full?: boolean;
  onAdd: (code: string) => void;
  placeholder?: string;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const id = useId();
  const results = searchCourses(courses, q);
  const show = open && q.trim().length > 0;

  const add = (code: string) => {
    if (picked.includes(code) || full) return;
    onAdd(code);
    setQ("");
    setAt(0);
  };

  return (
    <div className="relative">
      <label htmlFor={`${id}-input`} className="sr-only">
        Add a {term} class
      </label>
      <div className="flex h-12 items-center gap-2 rounded-full bg-km-fill px-4 focus-within:outline-2 focus-within:outline-km-ink">
        <Search className="size-5 shrink-0 text-km-text-3" aria-hidden="true" />
        <input
          id={`${id}-input`}
          role="combobox"
          aria-expanded={show}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={show && results[at] ? `${id}-opt-${at}` : undefined}
          value={q}
          disabled={full}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setAt((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setAt((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && results[at]) {
              e.preventDefault();
              add(results[at].code);
            } else if (e.key === "Escape") setOpen(false);
          }}
          placeholder={full ? "That's the most classes you can add" : placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-km-text-3 disabled:cursor-not-allowed"
        />
      </div>

      {show ? (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={`${term} classes`}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-[360px] overflow-y-auto rounded-km-panel bg-white p-1.5 shadow-km-float"
        >
          {results.length ? (
            results.map((c, i) => {
              const added = picked.includes(c.code);
              return (
                <li
                  key={c.code}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === at}
                  aria-disabled={added}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setAt(i)}
                  onClick={() => add(c.code)}
                  className={`flex cursor-pointer items-center gap-3 rounded-km-input px-3 py-2.5 ${i === at ? "bg-km-fill" : ""} ${added ? "cursor-default opacity-50" : ""}`}
                >
                  <span className="w-[92px] shrink-0 text-[14px] font-medium tabular-nums">{c.code}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px]">{c.title}</span>
                    <span className="block text-[12px] text-km-text-3">{subjectName(c.subject)}</span>
                  </span>
                  {added ? <span className="text-[12px] text-km-text-3">Added</span> : null}
                </li>
              );
            })
          ) : (
            <li className="px-3 py-3 text-[14px] text-km-text-3">No {term} class matches “{q.trim()}”.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
