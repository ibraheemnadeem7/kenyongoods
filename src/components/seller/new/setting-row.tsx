import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

// One setting on the Price step: the name and a short hint on the left, the control on the right, a hairline
// above. On phones the hint and control stack under the name. `as="div"` for groups of buttons.
export function SettingRow({
  label,
  hint,
  suggested = false,
  as = "div",
  children,
}: {
  label: string;
  hint?: ReactNode;
  suggested?: boolean; // filled in by AI and not changed yet
  as?: "label" | "div";
  children: ReactNode;
}) {
  const Tag = as;
  return (
    <Tag className="grid gap-3 border-t border-black/[0.07] py-6 sm:grid-cols-[180px_1fr] sm:gap-8">
      <span className="block">
        <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-ink">
          {label}
          {suggested ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ede5ff] px-2 py-0.5 text-[12px] font-semibold text-[#5b21b6]">
              <Sparkles className="size-3" aria-hidden="true" />
              Suggested
            </span>
          ) : null}
        </span>
        {hint ? <span className="mt-1 block text-[13px] leading-snug text-[#5c566b]">{hint}</span> : null}
      </span>
      <span className="block min-w-0">{children}</span>
    </Tag>
  );
}
