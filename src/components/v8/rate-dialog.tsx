"use client";

import { useState } from "react";

import type { ToRate } from "@/components/profile/profile-context";
import { REVIEW_MAX, privateInfoIn, shortDate, tagsFor } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";

import { Avatar } from "./avatar";
import { Dialog } from "./dialog";
import { StarInput } from "./star-input";
import { ui } from "./ui";

// Rate the other side of a trade (docs/feature-inventory.md 4.10): stars (required), quick tags and a short review
// (both optional). Escape, × or a click outside closes it without saving.
export function RateDialog({ open: item, onClose }: { open: ToRate; onClose: (saved: boolean) => void }) {
  const { person, rate } = useProfiles();
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState("");
  const other = person(item.otherId);
  const first = other.name.split(" ")[0];
  const problem = privateInfoIn(text);
  const toggle = (t: string) => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <Dialog label={`Rate ${other.name}`} onClose={() => onClose(false)} full={false}>
      <form
        className="px-6 pb-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!stars || problem) return;
          rate(item.sale.id, stars, tags, text);
          onClose(true);
        }}
      >
        <div className="flex items-center gap-3">
          <Avatar name={other.name} photo={other.photo} size={48} />
          <div className="min-w-0">
            <h2 className={ui.h3}>Rate {other.name}</h2>
            <p className={`truncate ${ui.meta}`}>
              {item.otherRole === "seller" ? "Seller" : "Buyer"} · {item.sale.title}
            </p>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className={ui.label}>How was it?</legend>
          <div className="mt-2">
            <StarInput value={stars} onChange={setStars} />
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className={ui.label}>
            What went well? <span className="font-normal text-km-text-3">(optional)</span>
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
                  className={`h-11 rounded-full px-4 text-[16px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:h-9 ${
                    on ? "bg-km-button text-white" : "bg-km-fill text-km-ink hover:bg-km-fill-strong"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="mt-6 block">
          <span className={ui.label}>
            Anything to add? <span className="font-normal text-km-text-3">(optional)</span>
          </span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, REVIEW_MAX))}
            rows={3}
            maxLength={REVIEW_MAX}
            placeholder={`What should others know about trading with ${first}?`}
            aria-describedby="rate-count"
            aria-invalid={!!problem}
            className={ui.textarea}
          />
        </label>
        <p id="rate-count" className={problem ? `mt-1.5 flex justify-between gap-3 ${ui.error}` : ui.hint}>
          <span>{problem ?? "Shown on their profile with your name."}</span>
          <span className="tabular-nums text-km-text-3">
            {text.length}/{REVIEW_MAX}
          </span>
        </p>

        <button type="submit" disabled={!stars || !!problem} className={`mt-6 ${ui.primaryBar}`}>
          {stars ? "Post rating" : "Pick 1 to 5 stars"}
        </button>
        <p className={`mt-3 text-center ${ui.meta}`}>You can rate once, until {shortDate(item.deadline)}. Ratings can&rsquo;t be edited.</p>
      </form>
    </Dialog>
  );
}
