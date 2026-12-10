"use client";

import { Flag, Reply } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ME } from "../seller/seller-data";
import { Avatar } from "./avatar";
import { REPLY_MAX, privateInfoIn, reportReasons, shortDate, type Rating, type ReportReason } from "./people";
import { useProfiles } from "./profile-store";
import { Stars } from "./stars";

const link = "text-[13px] font-medium text-[#3f3a4b] underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-plum";

// One review: who left it and for which item, stars, tags, text, and the rated person's reply.
// On reviews about you: Reply (once). On reviews you didn't write: Report.
export function ReviewItem({ r }: { r: Rating }) {
  const { person, reply, report, reported } = useProfiles();
  const [mode, setMode] = useState<"idle" | "reply" | "report">("idle");
  const [text, setText] = useState("");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const from = person(r.from);
  const to = person(r.to);
  const problem = privateInfoIn(text);
  const wasReported = reported(r.id);

  return (
    <li className="border-b border-black/[0.06] py-4 last:border-b-0">
      <div className="flex items-start gap-3">
        <Link href={`/u/${r.from}`} className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-plum" tabIndex={-1} aria-hidden="true">
          <Avatar name={from.name} photo={from.photo} size={36} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <Link href={`/u/${r.from}`} className="text-[15px] font-semibold text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plum">
              {r.from === ME ? "You" : from.name}
            </Link>
            <span className="truncate text-[13px] text-[#5c566b]">
              {r.toRole === "seller" ? "bought" : "sold them"} {r.item} · {shortDate(r.at)}
            </span>
          </p>
          <p className="mt-1 flex items-center gap-2">
            <Stars value={r.stars} />
            <span className="sr-only">{r.stars} out of 5 stars</span>
          </p>
          {r.tags.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
              {r.tags.map((t) => (
                <li key={t} className="rounded-full bg-[#f3f1ee] px-2.5 py-0.5 text-[12px] font-medium text-[#3f3a4b]">
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          {r.text ? <p className="mt-2 break-words text-[15px] leading-relaxed text-[#3f3a4b]">{r.text}</p> : null}

          {r.reply ? (
            <div className="mt-3 rounded-xl bg-[#f7f6f4] px-3.5 py-2.5">
              <p className="text-[13px] font-semibold text-ink">
                {r.to === ME ? "Your reply" : `Reply from ${to.name}`} <span className="font-normal text-[#5c566b]">· {shortDate(r.reply.at)}</span>
              </p>
              <p className="mt-0.5 break-words text-[14px] leading-relaxed text-[#3f3a4b]">{r.reply.text}</p>
            </div>
          ) : null}

          {mode === "reply" ? (
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim() || problem) return;
                reply(r.id, text);
                setMode("idle");
              }}
            >
              <label className="block">
                <span className="sr-only">Your reply to {from.name}</span>
                <textarea
                  autoFocus
                  value={text}
                  onChange={(e) => setText(e.target.value.slice(0, REPLY_MAX))}
                  rows={2}
                  maxLength={REPLY_MAX}
                  placeholder="Say thanks, or add context. You can reply once."
                  className="block w-full resize-none rounded-xl bg-white px-3.5 py-2.5 text-[15px] text-ink ring-1 ring-black/15 outline-none placeholder:text-[#8a8494] focus:ring-2 focus:ring-plum"
                />
              </label>
              <p className={`mt-1 flex justify-between gap-3 text-[12px] ${problem ? "text-[#9f1c1c]" : "text-[#5c566b]"}`}>
                <span>{problem ?? "Shown under the review."}</span>
                <span className="tabular-nums">
                  {text.length}/{REPLY_MAX}
                </span>
              </p>
              <div className="mt-2 flex gap-2">
                <button type="submit" disabled={!text.trim() || !!problem} className="flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-semibold text-white outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#b9b5bf]">
                  Post reply
                </button>
                <button type="button" onClick={() => setMode("idle")} className="flex h-10 items-center rounded-full px-3 text-[14px] text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
                  Cancel
                </button>
              </div>
            </form>
          ) : null}

          {mode === "report" && !wasReported ? (
            <form
              className="mt-3 rounded-xl bg-[#f7f6f4] p-3.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!reason) return;
                report(r.id, reason);
                setMode("idle");
              }}
            >
              <fieldset>
                <legend className="text-[14px] font-semibold text-ink">What&rsquo;s wrong with this review?</legend>
                <div className="mt-2 space-y-1">
                  {reportReasons.map((x) => (
                    <label key={x.key} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[14px] text-ink">
                      <input type="radio" name={`report-${r.id}`} checked={reason === x.key} onChange={() => setReason(x.key)} className="size-4 accent-[#6d28d9]" />
                      {x.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-2 flex gap-2">
                <button type="submit" disabled={!reason} className="flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-semibold text-white outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#b9b5bf]">
                  Send report
                </button>
                <button type="button" onClick={() => setMode("idle")} className="flex h-10 items-center rounded-full px-3 text-[14px] text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
                  Cancel
                </button>
              </div>
            </form>
          ) : null}

          {mode === "idle" ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              {r.to === ME && !r.reply ? (
                <button type="button" onClick={() => setMode("reply")} className={`inline-flex min-h-8 items-center gap-1 ${link}`}>
                  <Reply className="size-3.5" aria-hidden="true" />
                  Reply
                </button>
              ) : null}
              {r.from !== ME ? (
                wasReported ? (
                  <span role="status" className="text-[13px] text-[#5c566b]">
                    Reported. Thanks, we&rsquo;ll take a look.
                  </span>
                ) : (
                  <button type="button" onClick={() => setMode("report")} className={`inline-flex min-h-8 items-center gap-1 ${link}`}>
                    <Flag className="size-3.5" aria-hidden="true" />
                    Report<span className="sr-only"> review from {from.name}</span>
                  </button>
                )
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </li>
  );
}
