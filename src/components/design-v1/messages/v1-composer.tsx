"use client";

import { ArrowUp } from "lucide-react";
import { useState } from "react";

// Design v1 reply box: a rounded field with a round black send button inside it. Enter sends; Shift+Enter starts a
// new line. `starters` are one-tap first messages, shown as outlined chips while the conversation is empty.
export function V1Composer({ onSend, starters = [] }: { onSend: (body: string) => Promise<string | null> | void; starters?: string[] }) {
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
    <div className="border-t border-[#e6e6e6] bg-white p-3 sm:p-4">
      {error ? (
        <p role="alert" className="mb-2 text-[14px] font-semibold text-[#b42318]">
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
              className="rounded-full border border-[#d4d4d4] px-3.5 py-2 text-[14px] font-medium outline-none transition-colors hover:border-[#111111] focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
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
        className="flex items-end gap-2 rounded-[24px] border border-[#d4d4d4] bg-white p-1.5 pl-4 focus-within:border-[#111111]"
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
            className="block max-h-36 min-h-9 w-full resize-none bg-transparent py-1.5 text-[16px] leading-6 outline-none [field-sizing:content] placeholder:text-[#8a8a8a]"
          />
        </label>
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white outline-none transition-colors hover:bg-[#333333] focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#cfcfcf]"
        >
          <ArrowUp className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
