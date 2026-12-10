"use client";

import { useState } from "react";

import type { ToRate } from "@/components/profile/profile-context";
import { REVIEW_MAX, privateInfoIn, shortDate, tagsFor } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";

import { V10Avatar } from "./v10-avatar";
import { V10Dialog } from "./v10-dialog";
import { V10StarInput } from "./v10-star-input";
import { v } from "./v10-ui";

// Rate the other side of a trade in the v10 look: stars (required), quick tags and a short review (both optional).
// Escape, × or a click outside closes it without saving.
export function V10RateDialog({ open: item, onClose }: { open: ToRate; onClose: (saved: boolean) => void }) {
  const { person, rate } = useProfiles();
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState("");
  const other = person(item.otherId);
  const first = other.name.split(" ")[0];
  const problem = privateInfoIn(text);
  const toggle = (t: string) => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <V10Dialog label={`Rate ${other.name}`} onClose={() => onClose(false)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!stars || problem) return;
          rate(item.sale.id, stars, tags, text);
          onClose(true);
        }}
      >
        <div className="flex items-center gap-3 pr-8">
          <V10Avatar name={other.name} photo={other.photo} size={40} />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight">Rate {other.name}</h2>
            <p className="truncate text-[13px] text-zinc-500">
              {item.otherRole === "seller" ? "Seller" : "Buyer"} · {item.sale.title}
            </p>
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium">How was it?</legend>
          <div className="mt-2">
            <V10StarInput value={stars} onChange={setStars} />
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium">
            What went well? <span className="font-normal text-zinc-500">(optional)</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tagsFor(item.otherRole).map((t) => {
              const on = tags.includes(t);
              return (
                <button key={t} type="button" aria-pressed={on} onClick={() => toggle(t)} className={`${v.btn} ${v.sm} rounded-full ${on ? "bg-(--w-brand) text-white hover:bg-(--w-brand-ink)" : v.outline}`}>
                  {t}
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="mt-5 block">
          <span className="text-sm font-medium">
            Anything to add? <span className="font-normal text-zinc-500">(optional)</span>
          </span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, REVIEW_MAX))}
            rows={3}
            maxLength={REVIEW_MAX}
            placeholder={`What should others know about trading with ${first}?`}
            aria-describedby="v10-rate-count"
            aria-invalid={!!problem}
            className={`${v.input} mt-2 h-auto min-h-20 resize-y py-2`}
          />
        </label>
        <p id="v10-rate-count" className={`mt-1.5 flex justify-between gap-3 text-[13px] ${problem ? "font-medium text-red-600" : "text-zinc-500"}`}>
          <span>{problem ?? "Shown on their profile with your name."}</span>
          <span className="tabular-nums text-zinc-500">
            {text.length}/{REVIEW_MAX}
          </span>
        </p>

        <button type="submit" disabled={!stars || !!problem} className={`${v.btn} ${v.primary} ${v.md} mt-5 w-full`}>
          {stars ? "Post rating" : "Pick 1 to 5 stars"}
        </button>
        <p className="mt-2.5 text-center text-[13px] text-zinc-500">You can rate once, until {shortDate(item.deadline)}. Ratings can&rsquo;t be edited.</p>
      </form>
    </V10Dialog>
  );
}
