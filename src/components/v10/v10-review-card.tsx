"use client";

import Link from "next/link";
import { useState } from "react";

import { REPLY_MAX, privateInfoIn, reportReasons, shortDate, type Rating, type ReportReason } from "@/components/profile/people";
import { useProfiles } from "@/components/profile/profile-store";
import { ME } from "@/components/seller/seller-data";

import { useV10Base } from "./use-v10-base";
import { V10Avatar } from "./v10-avatar";
import { V10FieldGroup } from "./v10-field-group";
import { V10Option } from "./v10-option";
import { V10Stars } from "./v10-stars";
import { v } from "./v10-ui";

// One review in the v10 look: stars, the text, who and when, tags, and the reply indented under it. Reply (once) on
// reviews about you; Report on ones you didn't write.
export function V10ReviewCard({ r }: { r: Rating }) {
  const base = useV10Base();
  const { person, reply, report, reported } = useProfiles();
  const [mode, setMode] = useState<"idle" | "reply" | "report">("idle");
  const [text, setText] = useState("");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const from = person(r.from);
  const to = person(r.to);
  const problem = privateInfoIn(text);
  const wasReported = reported(r.id);
  const small = `${v.btn} ${v.sm}`;

  return (
    <li className="flex flex-col py-4">
      <p className="flex items-center gap-2">
        <V10Stars value={r.stars} size={14} />
        <span className="sr-only">{r.stars} out of 5 stars</span>
      </p>
      {r.text ? <p className="mt-1.5 text-sm leading-6 text-zinc-800">{r.text}</p> : null}
      <p className="mt-2 flex items-center gap-2 text-[13px] text-zinc-500">
        <V10Avatar name={from.name} photo={from.photo} size={20} />
        <Link href={`${base}/u/${r.from}`} className="shrink-0 whitespace-nowrap font-medium text-zinc-900 underline-offset-4 hover:underline">
          {r.from === ME ? "You" : from.name}
        </Link>
        <span className="truncate">
          · {r.toRole === "seller" ? "bought" : "sold them"} {r.item} · {shortDate(r.at)}
        </span>
      </p>
      {r.tags.length ? (
        <ul aria-label="Tags" className="mt-2 flex flex-wrap gap-1.5">
          {r.tags.map((t) => (
            <li key={t} className={v.badge}>
              {t}
            </li>
          ))}
        </ul>
      ) : null}

      {r.reply ? (
        <div className="mt-3 rounded-md border-l-2 border-zinc-200 bg-zinc-50 py-2 pl-3 pr-2">
          <p className="text-[12px] font-medium text-zinc-500">
            {r.to === ME ? "Your reply" : `Reply from ${to.name}`} · {shortDate(r.reply.at)}
          </p>
          <p className="mt-0.5 text-sm text-zinc-800">{r.reply.text}</p>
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
              aria-invalid={!!problem}
              className={`${v.input} h-auto min-h-16 resize-y py-2`}
            />
          </label>
          <p className={`mt-1.5 flex justify-between text-[13px] ${problem ? "font-medium text-red-600" : "text-zinc-500"}`}>
            <span>{problem ?? "Shown under the review."}</span>
            {problem ? null : (
              <span className="tabular-nums">
                {text.length}/{REPLY_MAX}
              </span>
            )}
          </p>
          <div className="mt-2 flex gap-2">
            <button type="submit" disabled={!text.trim() || !!problem} className={`${small} ${v.primary}`}>
              Post reply
            </button>
            <button type="button" onClick={() => setMode("idle")} className={`${small} ${v.outline}`}>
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
          <V10FieldGroup title="What's wrong with this review?" cols={1}>
            {reportReasons.map((x) => (
              <V10Option key={x.key} name={`report-${r.id}`} title={x.label} on={reason === x.key} onChange={() => setReason(x.key)} />
            ))}
          </V10FieldGroup>
          <div className="mt-3 flex gap-2">
            <button type="submit" disabled={!reason} className={`${small} ${v.primary}`}>
              Send report
            </button>
            <button type="button" onClick={() => setMode("idle")} className={`${small} ${v.outline}`}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {mode === "idle" ? (
        <div className="-ml-2 flex flex-wrap gap-1 pt-1">
          {r.to === ME && !r.reply ? (
            <button type="button" onClick={() => setMode("reply")} className={`${v.btn} ${v.ghost} h-7 px-2 text-[13px]`}>
              Reply
            </button>
          ) : null}
          {r.from !== ME ? (
            wasReported ? (
              <span role="status" className="flex h-7 items-center px-2 text-[13px] text-zinc-500">
                Reported. Thanks, we&rsquo;ll take a look.
              </span>
            ) : (
              <button type="button" onClick={() => setMode("report")} className={`${v.btn} ${v.ghost} h-7 px-2 text-[13px] text-zinc-500`}>
                Report<span className="sr-only"> review from {from.name}</span>
              </button>
            )
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
