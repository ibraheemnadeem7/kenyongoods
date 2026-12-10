"use client";

import { useState } from "react";

import { v } from "./v10-ui";

// The v10 "Request a book" form: title (required), class and a note (optional). Same fields as v9-book-request-form.tsx.
export function V10RequestForm({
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
  const label = "mb-1.5 block text-sm font-medium text-zinc-900";

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const err = await onSubmit(title, course || null, note || null);
        setBusy(false);
        if (err) setError(err);
      }}
      className="grid gap-4 sm:grid-cols-[1fr_180px]"
    >
      <label className="block">
        <span className={label}>Book title</span>
        <input
          autoFocus
          required
          minLength={2}
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Intermediate Microeconomics"
          className={v.input}
        />
      </label>
      <label className="block">
        <span className={label}>
          Class <span className="font-normal text-zinc-500">(optional)</span>
        </span>
        <input
          maxLength={20}
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          placeholder="ECON 201"
          className={`${v.input} uppercase placeholder:normal-case`}
        />
      </label>
      <label className="block sm:col-span-2">
        <span className={label}>
          Note <span className="font-normal text-zinc-500">(optional)</span>
        </span>
        <input
          maxLength={140}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Edition, or anything sellers should know"
          className={v.input}
        />
      </label>
      {error ? (
        <p role="alert" className="text-sm font-medium text-red-600 sm:col-span-2">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={busy} className={`${v.btn} ${v.primary} ${v.md}`}>
          {busy ? "Requesting…" : "Request book"}
        </button>
        <button type="button" onClick={onCancel} className={`${v.btn} ${v.ghost} ${v.md}`}>
          Cancel
        </button>
      </div>
    </form>
  );
}
