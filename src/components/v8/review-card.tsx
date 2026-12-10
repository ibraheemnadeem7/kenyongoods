"use client";

import Link from "next/link";
import { useState } from "react";

import { REPLY_MAX, privateInfoIn, reportReasons, shortDate, type Rating, type ReportReason } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";

import { Avatar } from "./avatar";
import { FormGroup } from "./form-group";
import { OptionRow } from "./option-row";
import { Stars } from "./stars";
import { ui } from "./ui";

// One review as a plain row in a list (minimal since 2026-11-08; docs/theme-spec-v8.md section 6): stars, the
// text, who and when, tags, and the reply indented under it. Reply (once) on reviews about you; Report on ones you didn't write.
export function ReviewCard({ r }: { r: Rating }) {
  const { person, reply, report, reported } = useProfiles();
  const [mode, setMode] = useState<"idle" | "reply" | "report">("idle");
  const [text, setText] = useState("");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const from = person(r.from);
  const to = person(r.to);
  const problem = privateInfoIn(text);
  const wasReported = reported(r.id);

  return (
    <li className="flex flex-col py-5">
      <p className="flex items-center gap-2">
        <Stars value={r.stars} size={14} />
        <span className="sr-only">{r.stars} out of 5 stars</span>
      </p>
      {r.text ? <p className="mt-2 text-[16px] leading-6">{r.text}</p> : null}
      <p className="mt-2 flex items-center gap-2 text-[14px] text-km-text-3">
        <Avatar name={from.name} photo={from.photo} size={24} />
        <Link href={`/u/${r.from}`} className="shrink-0 whitespace-nowrap font-medium text-km-ink underline-offset-4 hover:underline">
          {r.from === ME ? "You" : from.name}
        </Link>
        <span className="truncate">
          · {r.toRole === "seller" ? "bought" : "sold them"} {r.item} · {shortDate(r.at)}
        </span>
      </p>
      {r.tags.length ? (
        <ul aria-label="Tags" className="mt-2 flex flex-wrap gap-1.5">
          {r.tags.map((t) => (
            <li key={t} className={ui.tag}>
              {t}
            </li>
          ))}
        </ul>
      ) : null}

      {r.reply ? (
        <div className="mt-3 border-l-2 border-km-line pl-3">
          <p className="text-[12px] font-medium text-km-text-3">
            {r.to === ME ? "Your reply" : `Reply from ${to.name}`} · {shortDate(r.reply.at)}
          </p>
          <p className="mt-0.5 text-[14px]">{r.reply.text}</p>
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
            <textarea autoFocus value={text} onChange={(e) => setText(e.target.value.slice(0, REPLY_MAX))} rows={2} maxLength={REPLY_MAX} placeholder="Say thanks, or add context. You can reply once." aria-invalid={!!problem} className={ui.textarea} />
          </label>
          <p className={problem ? `mt-1.5 ${ui.error}` : ui.hint}>
            <span>{problem ?? "Shown under the review."}</span>
            {problem ? null : (
              <span className="tabular-nums">
                {text.length}/{REPLY_MAX}
              </span>
            )}
          </p>
          <div className="mt-2 flex gap-2">
            <button type="submit" disabled={!text.trim() || !!problem} className={ui.primaryPill}>
              Post reply
            </button>
            <button type="button" onClick={() => setMode("idle")} className={ui.secondaryPill}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {mode === "report" && !wasReported ? (
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason) return;
            report(r.id, reason);
            setMode("idle");
          }}
        >
          <FormGroup title="What's wrong with this review?">
            {reportReasons.map((x) => (
              <OptionRow key={x.key} name={`report-${r.id}`} title={x.label} on={reason === x.key} onChange={() => setReason(x.key)} />
            ))}
          </FormGroup>
          <div className="mt-3 flex gap-2">
            <button type="submit" disabled={!reason} className={ui.primaryPill}>
              Send report
            </button>
            <button type="button" onClick={() => setMode("idle")} className={ui.secondaryPill}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {mode === "idle" ? (
        <div className="flex flex-wrap gap-4 pt-1 text-[14px]">
          {r.to === ME && !r.reply ? (
            <button type="button" onClick={() => setMode("reply")} className={`h-9 ${ui.textLink}`}>
              Reply
            </button>
          ) : null}
          {r.from !== ME ? (
            wasReported ? (
              <span role="status" className="flex h-9 items-center text-km-text-3">
                Reported. Thanks, we&rsquo;ll take a look.
              </span>
            ) : (
              <button type="button" onClick={() => setMode("report")} className={`h-9 text-km-text-3 ${ui.textLink}`}>
                Report<span className="sr-only"> review from {from.name}</span>
              </button>
            )
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
