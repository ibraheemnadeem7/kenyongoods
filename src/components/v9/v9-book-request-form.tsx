"use client";

import { useState } from "react";

import { w } from "./v9-ui";

const input =
  "h-12 w-full rounded-xl border border-(--w-line) bg-white px-4 text-[16px] outline-none placeholder:text-(--w-muted) focus:border-(--w-cta) focus:ring-4 focus:ring-(--w-tint)";

// The short form for asking for a book: the title (required), the class (optional, like ECON 101) and a note
// (optional). Opens from "Didn't find the book you're looking for?" with what was searched filled in.
export function V9BookRequestForm({
  initialTitle = "",
  initialCourse = "",
  onSubmit,
  onCancel,
}: {
  initialTitle?: string;
  initialCourse?: string;
  onSubmit: (title: string, course: string | null, note: string | null) => Promise<string | null>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [course, setCourse] = useState(initialCourse);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const err = await onSubmit(title, course || null, note || null);
        setBusy(false);
        if (err) setError(err);
      }}
      className="mt-4 grid gap-3 sm:grid-cols-[1fr_200px]"
    >
      <label className="block">
        <span className="mb-1 block text-[14px] font-medium text-(--w-ink-2)">Book title</span>
        <input autoFocus required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Intermediate Microeconomics" className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-[14px] font-medium text-(--w-ink-2)">
          Class <span className="font-normal text-(--w-muted)">(optional)</span>
        </span>
        <input maxLength={20} value={course} onChange={(e) => setCourse(e.target.value)} placeholder="ECON 201" className={`${input} uppercase placeholder:normal-case`} />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1 block text-[14px] font-medium text-(--w-ink-2)">
          Note <span className="font-normal text-(--w-muted)">(optional)</span>
        </span>
        <input maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Edition, or anything sellers should know" className={input} />
      </label>
      {error ? (
        <p role="alert" className="text-[14px] font-semibold text-(--w-price) sm:col-span-2">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className={`inline-flex h-12 items-center rounded-full bg-(--w-cta) px-6 text-[16px] font-semibold text-white hover:bg-(--w-cta-hover) disabled:opacity-50 ${w.focus}`}
        >
          {busy ? "Requesting…" : "Request this book"}
        </button>
        <button type="button" onClick={onCancel} className={`inline-flex h-12 items-center rounded-full px-5 text-[16px] font-semibold text-(--w-ink-2) hover:bg-(--w-tile) ${w.focus}`}>
          Cancel
        </button>
      </div>
    </form>
  );
}
