"use client";

import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { fieldInput } from "./v9-field";

// A dropdown that lets you pick up to `max` options (majors, minors, concentrations on the sign-up form).
// Click the box to open the list, type to narrow it, tick options; picked ones show as chips with an × under the box.
// Keyboard: Enter or Space opens it, arrows move, Enter ticks, Escape closes.
export function V9PickMany({
  id,
  options,
  value,
  onChange,
  max,
  placeholder,
  invalid,
  describedBy,
}: {
  id: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  max: number;
  placeholder: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const listId = useId();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
  }, [options, query]);
  const full = value.length >= max;

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  function toggle(o: string) {
    if (value.includes(o)) return onChange(value.filter((v) => v !== o));
    if (full) return;
    // "Undeclared" can't sit next to a real major.
    if (o === "Undeclared") return onChange(["Undeclared"]);
    onChange([...value.filter((v) => v !== "Undeclared"), o]);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation(); // close the list, not the pop-up around the form
      setOpen(false);
      box.current?.querySelector<HTMLButtonElement>("button")?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[active]) toggle(shown[active]);
    }
  }

  return (
    <div ref={box} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-describedby={describedBy}
        onClick={() => {
          setOpen((o) => !o);
          setQuery("");
          setActive(0);
        }}
        className={`${fieldInput} flex items-center justify-between gap-2 text-left ${invalid ? "outline-2 outline-km-red" : ""}`}
      >
        <span className={`truncate ${value.length ? "text-km-ink" : "text-km-text-3"}`}>{value.length ? `${value.length} picked` : placeholder}</span>
        <ChevronDown className={`size-5 shrink-0 text-km-text-2 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {value.length ? (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Picked">
          {value.map((v) => (
            <li key={v} className="inline-flex h-8 items-center gap-1 rounded-full bg-(--w-tint) pl-3 pr-1 text-[14px] font-semibold text-(--w-brand)">
              {v}
              <button
                type="button"
                onClick={() => toggle(v)}
                aria-label={`Remove ${v}`}
                className="flex size-6 items-center justify-center rounded-full outline-none hover:bg-(--w-tint-strong) focus-visible:outline-2 focus-visible:outline-(--w-brand)"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {open ? (
        <div className="absolute left-0 right-0 top-[52px] z-30 rounded-km-input border border-km-line bg-white p-1.5 shadow-km-menu" onKeyDown={onKey}>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-km-text-3" aria-hidden="true" />
            <input
              ref={search}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              placeholder="Type to search"
              aria-label="Search the list"
              aria-controls={listId}
              aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
              className="h-10 w-full rounded-lg bg-km-fill pl-9 pr-3 text-[15px] outline-none focus-visible:outline-2 focus-visible:outline-km-ink"
            />
          </div>
          <p className="px-2.5 pb-1 pt-2 text-[13px] text-km-text-3">{full ? `That's the most (${max}). Remove one to pick another.` : `Pick up to ${max}.`}</p>
          <ul id={listId} role="listbox" aria-multiselectable="true" className="max-h-56 overflow-y-auto">
            {shown.length === 0 ? <li className="px-2.5 py-2 text-[15px] text-km-text-3">No match</li> : null}
            {shown.map((o, i) => {
              const on = value.includes(o);
              const off = !on && full;
              return (
                <li
                  key={o}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={on}
                  aria-disabled={off || undefined}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => toggle(o)}
                  className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[15px] ${i === active ? "bg-km-fill" : ""} ${off ? "cursor-not-allowed text-km-text-3" : "text-km-ink"}`}
                >
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-[5px] border ${on ? "border-(--w-brand) bg-(--w-brand) text-white" : "border-km-text-3 bg-white"}`}>
                    {on ? <Check className="size-3.5" aria-hidden="true" strokeWidth={3} /> : null}
                  </span>
                  {o}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
