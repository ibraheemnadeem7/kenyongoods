"use client";

import { SendHorizontal } from "lucide-react";
import { useState } from "react";

// The box at the bottom of a conversation. Enter sends; Shift+Enter starts a new line.
// `starters` are one-tap first messages, shown while the conversation is empty.
export function MessageComposer({ onSend, starters = [] }: { onSend: (body: string) => Promise<string | null> | void; starters?: string[] }) {
  const [text, setText] = useState("");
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
    <div className="border-t border-black/[0.06] bg-white p-3 sm:p-4">
      {error ? (
        <p role="alert" className="mb-2 text-[14px] text-[#9f1c1c]">
          {error}
        </p>
      ) : null}
      {starters.length ? (
        <div className="mb-3 flex flex-wrap gap-2">
          {starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="rounded-full px-3.5 py-2 text-[14px] text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum"
            >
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
            className="block max-h-36 min-h-12 w-full resize-none rounded-3xl bg-white px-4 py-3 text-[16px] leading-6 text-ink ring-1 ring-black/15 outline-none [field-sizing:content] placeholder:text-[#8a8494] focus:ring-2 focus:ring-plum"
          />
        </label>
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-plum text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#c9b8f0]"
        >
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
