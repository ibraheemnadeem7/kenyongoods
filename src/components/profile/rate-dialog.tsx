"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Avatar } from "./avatar";
import { REVIEW_MAX, privateInfoIn, shortDate, tagsFor } from "./people";
import { useProfiles, type ToRate } from "./profile-store";
import { StarInput } from "./star-input";

// Rate the other side of a trade: stars (required), quick tags and a short review (both optional).
// Escape, the X or a click outside closes it without saving.
export function RateDialog({ open: item, onClose }: { open: ToRate; onClose: (saved: boolean) => void }) {
  const { person, rate } = useProfiles();
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const other = person(item.otherId);
  const first = other.name.split(" ")[0];
  const problem = privateInfoIn(text);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLInputElement>("input[type=radio]")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose(false);
    document.addEventListener("keydown", onKey);
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = scroll;
      back?.focus();
    };
  }, [onClose]);

  const toggle = (t: string) => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#16121f]/40 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose(false)}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rate-h"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-[0_24px_64px_rgba(22,18,31,0.25)] sm:max-w-[460px] sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <Avatar name={other.name} photo={other.photo} size={44} />
          <div className="min-w-0 flex-1">
            <h2 id="rate-h" className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
              Rate {other.name}
            </h2>
            <p className="truncate text-[14px] text-[#5c566b]">
              {item.otherRole === "seller" ? "Seller" : "Buyer"} · {item.sale.title}
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={() => onClose(false)} className="-mr-1 flex size-10 items-center justify-center rounded-full text-[#3f3a4b] outline-none hover:bg-[#f3f1ee] focus-visible:ring-2 focus-visible:ring-plum">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!stars || problem) return;
            rate(item.sale.id, stars, tags, text);
            onClose(true);
          }}
        >
          <fieldset>
            <legend className="text-[15px] font-semibold text-ink">How was it?</legend>
            <div className="mt-2">
              <StarInput value={stars} onChange={setStars} />
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="text-[15px] font-semibold text-ink">
              What went well? <span className="font-normal text-[#5c566b]">(optional)</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {tagsFor(item.otherRole).map((t) => {
                const on = tags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(t)}
                    className={`h-10 rounded-full px-4 text-[14px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-plum ${
                      on ? "bg-[#f4efff] text-[#3b1a7a] ring-2 ring-plum" : "text-ink ring-1 ring-black/15 hover:ring-ink"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="mt-5 block">
            <span className="text-[15px] font-semibold text-ink">
              Anything to add? <span className="font-normal text-[#5c566b]">(optional)</span>
            </span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, REVIEW_MAX))}
              rows={3}
              maxLength={REVIEW_MAX}
              placeholder={`What should others know about trading with ${first}?`}
              aria-describedby="rate-count"
              aria-invalid={!!problem}
              className="mt-2 block w-full resize-none rounded-xl bg-white px-3.5 py-2.5 text-[15px] leading-snug text-ink ring-1 ring-black/15 outline-none placeholder:text-[#8a8494] focus:ring-2 focus:ring-plum"
            />
          </label>
          <p id="rate-count" className={`mt-1 flex justify-between gap-3 text-[12px] ${problem ? "text-[#9f1c1c]" : "text-[#5c566b]"}`}>
            <span>{problem ?? "Shown on their profile with your name."}</span>
            <span className="tabular-nums">
              {text.length}/{REVIEW_MAX}
            </span>
          </p>

          <button
            type="submit"
            disabled={!stars || !!problem}
            className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-plum px-6 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#c9b8f0]"
          >
            {stars ? "Post rating" : "Pick 1 to 5 stars"}
          </button>
          <p className="mt-2 text-center text-[12px] text-[#5c566b]">You can rate once, until {shortDate(item.deadline)}. Ratings can&rsquo;t be edited.</p>
        </form>
      </div>
    </div>
  );
}
