"use client";

import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ui } from "./ui";

// The reply box at the bottom of a conversation (docs/feature-inventory.md 4.8): a gray pill and a black send
// circle. Enter sends; Shift+Enter starts a new line. `starters` are one-tap first messages while it's empty.
// `draft` fills the box (from "Message seller" on a listing) without sending it.
export function Composer({ onSend, starters = [], draft = null }: { onSend: (body: string) => Promise<string | null> | void; starters?: string[]; draft?: string | null }) {
  const [text, setText] = useState("");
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
  const [error, setError] = useState("");
  const send = async (body: string) => {
    if (!body.trim()) return;
    setText("");
    setError("");
    const err = await onSend(body);
    if (err) {
      setError(err);
      setText(body); // keep what they wrote so they can try again
    }
  };

  return (
    <div className="border-t border-km-line p-3">
      {error ? (
        <p role="alert" className={`mb-2 ${ui.error}`}>
          {error}
        </p>
      ) : null}
      {starters.length ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {starters.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className={ui.secondaryPill}>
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
            className="block max-h-40 min-h-11 w-full resize-none field-sizing-content rounded-[22px] bg-km-fill px-4 py-2.5 text-[16px] leading-6 outline-none placeholder:text-km-text-3 focus-visible:outline-2 focus-visible:outline-km-ink"
          />
        </label>
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-km-button text-white outline-none hover:bg-km-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink disabled:opacity-40"
        >
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
