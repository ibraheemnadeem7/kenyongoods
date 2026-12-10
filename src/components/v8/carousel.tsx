"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

// A home-page section (docs/theme-spec-v8.md 5.5): title, "See all" and two arrows on the right, then a
// sideways row of cards (6 visible on wide screens like Uber Eats, about 2.3 on phones) that snaps to each card.
export function Carousel({ id, title, onSeeAll, children }: { id: string; title: string; onSeeAll: () => void; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const check = () => setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      ro.disconnect();
    };
  }, []);

  const go = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth, behavior: "smooth" });
  const arrow =
    "hidden size-8 items-center justify-center rounded-full bg-km-fill text-km-ink outline-none transition-colors hover:bg-km-fill-strong focus-visible:outline-2 focus-visible:outline-km-ink disabled:text-[#c4c4c4] disabled:hover:bg-km-fill sm:flex";

  return (
    <section aria-labelledby={`${id}-h`}>
      <div className="flex items-center gap-3">
        <h2 id={`${id}-h`} className="flex-1 font-km-display text-[22px] font-bold leading-7 tracking-[-0.01em] text-km-ink sm:text-[24px]">
          {title}
        </h2>
        <button
          type="button"
          onClick={onSeeAll}
          className="h-11 rounded-full px-2 text-[14px] font-medium text-km-ink underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-km-ink sm:h-8"
        >
          See all<span className="sr-only"> {title.toLowerCase()}</span>
        </button>
        <button type="button" aria-label={`Scroll ${title} back`} disabled={edge.start} onClick={() => go(-1)} className={arrow}>
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button type="button" aria-label={`Scroll ${title} forward`} disabled={edge.end} onClick={() => go(1)} className={arrow}>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div
        ref={row}
        className="relative -mx-4 mt-4 grid snap-x snap-mandatory auto-cols-[44%] grid-flow-col gap-4 overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] sm:mx-0 sm:auto-cols-[calc((100%-32px)/3)] sm:scroll-px-0 sm:px-0 md:auto-cols-[calc((100%-48px)/4)] lg:auto-cols-[calc((100%-64px)/5)] xl:auto-cols-[calc((100%-80px)/6)]"
      >
        {children}
      </div>
    </section>
  );
}
