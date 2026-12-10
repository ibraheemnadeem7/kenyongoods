"use client";

import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { v } from "./v10-ui";

// The v10 reply box (same behavior as v8/composer.tsx): a bordered text box and a purple send button. Enter sends;
// Shift+Enter starts a new line. `starters` are one-tap first messages while empty; `draft` fills the box unsent.
export function V10Composer({
  onSend,
  starters = [],
  draft = null,
}: {
  onSend: (body: string) => Promise<string | null> | void;
  starters?: string[];
  draft?: string | null;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!draft) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- put the listing's draft in the box once
    setText(draft);
    const el = box.current;
    if (el) {
      el.focus();
      requestAnimationFrame(() => el.setSelectionRange(draft.length, draft.length));
    }
  }, [draft]);

  const send = async (body: string) => {
    if (!body.trim()) return;
    setText("");
    setError("");
    const err = await onSend(body);
    if (err) {
      setError(err);
      setText(body);
    }
  };

  return (
    <div className="border-t border-zinc-200 p-3">
      {error ? (
        <p role="alert" className="mb-2 text-sm font-medium text-red-600">
          {error}
        </p>
      ) : null}
      {starters.length ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {starters.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className={`${v.btn} ${v.outline} ${v.sm}`}>
              {s}
            </button>
          ))}
        </div>
      ) : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="flex items-end gap-2"
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Write a message</span>
          <textarea
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(text);
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder="Write a message"
            className="block max-h-40 min-h-9 w-full resize-none field-sizing-content rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm leading-6 shadow-xs outline-none placeholder:text-zinc-400 focus-visible:border-zinc-400 focus-visible:ring-[3px] focus-visible:ring-zinc-300/60"
          />
        </label>
        <button type="submit" disabled={!text.trim()} aria-label="Send" className={`${v.btn} ${v.primary} size-9`}>
          <SendHorizontal aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
