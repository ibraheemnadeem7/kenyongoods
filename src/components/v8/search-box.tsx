"use client";

import { Search, X } from "lucide-react";
import { useRef } from "react";

// The buying page's search (docs/theme-spec-v8.md 5.1): a gray pill that grows to fill the header.
// Results update as you type; Enter just closes the keyboard. The text stays so it can be edited.
export function SearchBox({ query, onQuery }: { query: string; onQuery: (q: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        input.current?.blur();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      className="flex h-11 min-w-0 flex-1 items-center rounded-full bg-km-fill focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-km-ink sm:h-10"
    >
      <Search className="ml-4 size-5 shrink-0 text-km-ink" aria-hidden="true" />
      <label className="min-w-0 flex-1">
        <span className="sr-only">Search listings</span>
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search for anything"
          className="h-11 w-full bg-transparent px-3 text-[16px] text-km-ink outline-none placeholder:text-km-text-3 sm:h-10 [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      {query ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onQuery("");
            input.current?.focus();
          }}
          className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-full text-km-ink outline-none hover:bg-km-fill-strong focus-visible:outline-2 focus-visible:outline-km-ink"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </form>
  );
}
