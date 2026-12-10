import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

// Label + control. `as="div"` for groups of buttons (which can't sit inside a <label>).
export function Field({
  label,
  hint,
  suggested = false,
  as = "label",
  children,
}: {
  label: string;
  hint?: string;
  suggested?: boolean; // filled in by AI and not changed yet
  as?: "label" | "div";
  children: ReactNode;
}) {
  const Tag = as;
  return (
    <Tag className="block">
      <span className="mb-2 block text-[15px] font-semibold text-ink">
        {label}
        {hint ? <span className="ml-1.5 font-normal text-[#5c566b]">{hint}</span> : null}
        {suggested ? (
          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#ede5ff] px-2 py-0.5 align-middle text-[12px] font-semibold text-[#5b21b6]">
            <Sparkles className="size-3" aria-hidden="true" />
            Suggested
          </span>
        ) : null}
      </span>
      {children}
    </Tag>
  );
}

export const inputClass =
  "h-12 w-full rounded-xl bg-white px-4 text-[16px] text-ink ring-1 ring-black/15 outline-none placeholder:text-[#8a8494] focus:ring-2 focus:ring-plum";
