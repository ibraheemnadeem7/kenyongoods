import { categories, conditions, dorms, type Draft } from "@/components/seller/new/draft";

import { V10FieldGroup } from "./v10-field-group";
import { V10Option } from "./v10-option";
import { V10Suggested } from "./v10-suggested";
import { v } from "./v10-ui";

const label = "flex items-center gap-2 text-sm font-medium text-zinc-900";
const hint = "mt-1.5 flex justify-between text-[13px] text-zinc-500";

// Step 2 of a listing in the v10 look: title, category, condition, pickup spot (or course code for books) and an
// optional note. Fields the AI filled are tagged "Suggested" until changed.
export function V10FormDetails({ d, set, ai, note }: { d: Draft; set: (p: Partial<Draft>) => void; ai: Set<keyof Draft>; note?: string }) {
  const isBook = d.category === "books";
  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">What are you selling?</h2>
      {ai.size ? <p className="mt-1 text-sm text-zinc-500">We filled in what we could from your photos. Check it and change anything.</p> : null}
      {note ? (
        <p role="status" className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
          {note}
        </p>
      ) : null}

      <div className="mt-5 space-y-6">
        <label className="block">
          <span className={label}>
            Title
            {ai.has("title") ? <V10Suggested /> : null}
          </span>
          <input value={d.title} onChange={(e) => set({ title: e.target.value })} maxLength={80} placeholder="e.g. Desk lamp, white" className={`${v.input} mt-2`} />
        </label>

        <V10FieldGroup title="Category" suggested={ai.has("category")} cols={3}>
          {categories.map((c) => (
            <V10Option key={c.key} name="category" title={c.label} on={d.category === c.key} onChange={() => set({ category: c.key, where: c.key === "books" || d.category === "books" ? "" : d.where })} />
          ))}
        </V10FieldGroup>

        <V10FieldGroup title="Condition" suggested={ai.has("condition")} cols={3}>
          {conditions.map((c) => (
            <V10Option key={c} name="condition" title={c} on={d.condition === c} onChange={() => set({ condition: c })} />
          ))}
        </V10FieldGroup>

        {isBook ? (
          <label className="block">
            <span className={label}>
              Course code
              {ai.has("where") ? <V10Suggested /> : null}
            </span>
            <input value={d.where} onChange={(e) => set({ where: e.target.value.toUpperCase() })} maxLength={12} placeholder="MATH 111" className={`${v.input} mt-2 max-w-[220px] uppercase`} />
            <span className={hint}>So classmates can find it.</span>
          </label>
        ) : (
          <label className="block">
            <span className={label}>Pickup spot</span>
            <select
              value={d.where}
              onChange={(e) => set({ where: e.target.value })}
              className={`${v.input} mt-2 max-w-[320px] appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-9`}
              style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" }}
            >
              <option value="">Choose a dorm</option>
              {dorms.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
            <span className={hint}>The building only. Never your room.</span>
          </label>
        )}

        <label className="block">
          <span className={label}>
            Anything buyers should know? <span className="font-normal text-zinc-500">(optional)</span>
            {ai.has("description") ? <V10Suggested /> : null}
          </span>
          <textarea
            value={d.description}
            onChange={(e) => set({ description: e.target.value })}
            rows={3}
            maxLength={500}
            placeholder="Scratches, missing parts, when you can meet"
            className={`${v.input} mt-2 h-auto min-h-20 resize-y py-2`}
          />
          <span className={hint}>
            <span />
            <span className="tabular-nums">{d.description.length}/500</span>
          </span>
        </label>
      </div>
    </div>
  );
}
