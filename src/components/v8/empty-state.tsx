import Image from "next/image";
import type { ReactNode } from "react";

// Nothing to show (docs/theme-spec-v8.md 5.20): an illustration, one bold line, one gray line, at most one action.
export function EmptyState({ title, line, action, icon = "free" }: { title: string; line?: ReactNode; action?: ReactNode; icon?: string }) {
  return (
    <div className="flex flex-col items-center px-4 pt-16 text-center">
      <Image src={`/categories/${icon}.svg`} alt="" width={48} height={48} className="size-12 opacity-80" unoptimized />
      <p className="mt-4 font-km-display text-[20px] font-bold leading-6 text-km-ink">{title}</p>
      {line ? <p className="mt-1 text-[16px] leading-6 text-km-text-3">{line}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
