"use client";

import { ChevronDown, X } from "lucide-react";
import { useState } from "react";

import { CheckRow } from "./check-row";
import { Popover } from "./popover";

export type ChipOption = { key: string; label: string; count?: number };

// One filter chip with a dropdown of single-choice options (docs/theme-spec-v8.md 5.4).
// At its default it's a gray pill with the filter's name; with a value set it turns black, shows the value,
// and gets an × that puts it back to the default.
export function ChipMenu({
  name,
  options,
  value,
  defaultKey,
  onChange,
}: {
  name: string;
  options: ChipOption[];
  value: string;
  defaultKey: string;
  onChange: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const set = value !== defaultKey;
  const current = options.find((o) => o.key === value);

  return (
    <Popover
      open={open}
      onClose={() => setOpen(false)}
      label={name}
      trigger={
        <span
          className={`flex h-11 items-center rounded-full text-[16px] font-medium transition-colors sm:h-9 ${
            set ? "bg-km-button text-white" : "bg-km-fill text-km-ink hover:bg-km-fill-strong"
          }`}
        >
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={`flex h-full items-center gap-1.5 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink ${set ? "pl-4 pr-1" : "px-4"}`}
          >
            <span className="whitespace-nowrap">{set && current ? current.label : name}</span>
            {set ? <span className="sr-only">, {name}</span> : <ChevronDown className="size-4" aria-hidden="true" />}
          </button>
          {set ? (
            <button
              type="button"
              aria-label={`Remove filter: ${current?.label ?? name}`}
              onClick={() => onChange(defaultKey)}
              className="mr-1 flex size-7 items-center justify-center rounded-full outline-none hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </span>
      }
    >
      <div role="menu" aria-label={name}>
        {options.map((o) => (
          <CheckRow
            key={o.key}
            kind="radio"
            label={o.label}
            count={o.count}
            on={o.key === value}
            onClick={() => {
              onChange(o.key);
              setOpen(false);
            }}
          />
        ))}
      </div>
    </Popover>
  );
}
