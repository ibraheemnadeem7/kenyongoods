import { ChoiceChips } from "./choice-chips";
import { categories, conditions, dorms, type Draft } from "./draft";
import { Field, inputClass } from "./field";

// Step 2: what it is. Title, category, condition, where to pick it up (or the course, for books), and an optional note.
export function StepDetails({ d, set, ai, note }: { d: Draft; set: (p: Partial<Draft>) => void; ai: Set<keyof Draft>; note?: string }) {
  const isBook = d.category === "books";
  return (
    <div>
      <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">What are you selling?</h2>
      {ai.size ? <p className="mt-1 text-[15px] text-[#5c566b]">We filled in what we could from your photos. Check it and change anything.</p> : null}
      {note ? <p role="status" className="mt-4 rounded-xl bg-[#fff6db] px-4 py-3 text-[14px] text-[#6b4e00]">{note}</p> : null}

      <div className="mt-6 space-y-7">
        <Field label="Title" suggested={ai.has("title")}>
          <input
            value={d.title}
            onChange={(e) => set({ title: e.target.value })}
            maxLength={80}
            placeholder="e.g. Desk lamp, white"
            className={inputClass}
          />
        </Field>

        <Field label="Category" as="div" suggested={ai.has("category")}>
          <ChoiceChips
            label="Category"
            options={categories}
            value={d.category}
            onChange={(c) => set({ category: c, where: c === "books" || d.category === "books" ? "" : d.where })}
          />
        </Field>

        <Field label="Condition" as="div" suggested={ai.has("condition")}>
          <ChoiceChips label="Condition" options={conditions.map((c) => ({ key: c, label: c }))} value={d.condition} onChange={(c) => set({ condition: c })} />
        </Field>

        {isBook ? (
          <Field label="Course code" hint="so classmates can find it" suggested={ai.has("where")}>
            <input
              value={d.where}
              onChange={(e) => set({ where: e.target.value.toUpperCase() })}
              maxLength={12}
              placeholder="MATH 111"
              className={`${inputClass} uppercase`}
            />
          </Field>
        ) : (
          <Field label="Pickup spot">
            <select value={d.where} onChange={(e) => set({ where: e.target.value })} className={`${inputClass} ${d.where ? "" : "text-[#8a8494]"}`}>
              <option value="">Choose a dorm</option>
              {dorms.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Anything buyers should know?" hint="optional" suggested={ai.has("description")}>
          <textarea
            value={d.description}
            onChange={(e) => set({ description: e.target.value })}
            rows={3}
            maxLength={500}
            placeholder="Scratches, missing parts, when you can meet"
            className={`${inputClass} h-auto resize-none py-3`}
          />
        </Field>
      </div>
    </div>
  );
}
