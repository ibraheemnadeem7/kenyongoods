import { categories, conditions, dorms, type Draft } from "@/components/seller/new/draft";

import { FormGroup } from "./form-group";
import { OptionRow } from "./option-row";
import { ui } from "./ui";

const tag = <span className="ml-2 inline-flex h-5 items-center rounded-km-badge bg-km-green px-1.5 text-[12px] font-medium text-white">Suggested</span>;

// Step 2: what it is (docs/feature-inventory.md 4.4). Title, category, condition, pickup spot (or course code for
// books) and an optional note. Fields the AI filled are tagged "Suggested" until changed.
export function FormDetails({ d, set, ai, note }: { d: Draft; set: (p: Partial<Draft>) => void; ai: Set<keyof Draft>; note?: string }) {
  const isBook = d.category === "books";
  return (
    <div>
      <h2 className={ui.h2}>What are you selling?</h2>
      {ai.size ? <p className={`mt-1 ${ui.sub}`}>We filled in what we could from your photos. Check it and change anything.</p> : null}
      {note ? (
        <p role="status" className="mt-3 rounded-km-input bg-km-fill px-4 py-3 text-[14px] text-km-text-2">
          {note}
        </p>
      ) : null}

      <div className="mt-6 space-y-8">
        <label className="block">
          <span className={ui.label}>
            Title
            {ai.has("title") ? tag : null}
          </span>
          <input value={d.title} onChange={(e) => set({ title: e.target.value })} maxLength={80} placeholder="e.g. Desk lamp, white" className={ui.input} />
        </label>

        <FormGroup title="Category" sub="Choose one" suggested={ai.has("category")}>
          {categories.map((c) => (
            <OptionRow key={c.key} name="category" title={c.label} on={d.category === c.key} onChange={() => set({ category: c.key, where: c.key === "books" || d.category === "books" ? "" : d.where })} />
          ))}
        </FormGroup>

        <FormGroup title="Condition" sub="Choose one" suggested={ai.has("condition")}>
          {conditions.map((c) => (
            <OptionRow key={c} name="condition" title={c} on={d.condition === c} onChange={() => set({ condition: c })} />
          ))}
        </FormGroup>

        {isBook ? (
          <label className="block">
            <span className={ui.label}>
              Course code
              {ai.has("where") ? tag : null}
            </span>
            <input value={d.where} onChange={(e) => set({ where: e.target.value.toUpperCase() })} maxLength={12} placeholder="MATH 111" className={`${ui.input} uppercase`} />
            <span className={ui.hint}>So classmates can find it.</span>
          </label>
        ) : (
          <label className="block">
            <span className={ui.label}>Pickup spot</span>
            <select value={d.where} onChange={(e) => set({ where: e.target.value })} className={`${ui.input} appearance-none bg-[length:16px] bg-[right_16px_center] bg-no-repeat`} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" }}>
              <option value="">Choose a dorm</option>
              {dorms.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
            <span className={ui.hint}>The building only. Never your room.</span>
          </label>
        )}

        <label className="block">
          <span className={ui.label}>
            Anything buyers should know? <span className="font-normal text-km-text-3">(optional)</span>
            {ai.has("description") ? tag : null}
          </span>
          <textarea value={d.description} onChange={(e) => set({ description: e.target.value })} rows={3} maxLength={500} placeholder="Scratches, missing parts, when you can meet" className={ui.textarea} />
          <span className={ui.hint}>
            <span />
            <span className="tabular-nums">{d.description.length}/500</span>
          </span>
        </label>
      </div>
    </div>
  );
}
