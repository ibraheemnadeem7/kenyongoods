"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { w } from "./v9-ui";

// A home-page section like Weee!'s "New Finds, Just Landed": the title (with an optional red countdown after it)
// and an outlined "More >" pill, then a sideways row of tiles with a round white arrow floating on the right edge of
// the photos (and on the left once you've scrolled). Five or six tiles across on wide screens, about 2.2 on phones.
export function V9Shelf({ id, title, extra, onMore, children }: { id: string; title: string; extra?: ReactNode; onMore: () => void; children: ReactNode }) {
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

  const go = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.85, behavior: "smooth" });
  // Sits on the photos: the row's tiles are square, so the middle of a photo is half a tile down.
  const arrow = `absolute top-[calc(var(--tile)/2)] z-20 hidden -translate-y-1/2 sm:flex ${w.floatCircle}`;

  return (
    <section aria-labelledby={`${id}-h`}>
      <div className="flex items-center gap-3">
        <h2 id={`${id}-h`} className={`flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 ${w.h2}`}>
          <span>{title}</span>
          {extra}
        </h2>
        <button type="button" onClick={onMore} className={w.morePill}>
          More<span className="sr-only"> {title.toLowerCase()}</span>
          <ChevronRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      <div className="relative mt-4 @container [--tile:44cqw] sm:[--tile:calc((100cqw_-_32px)/3)] md:[--tile:calc((100cqw_-_48px)/4)] xl:[--tile:calc((100cqw_-_64px)/5)] 2xl:[--tile:calc((100cqw_-_80px)/6)]">
        <div
          ref={row}
          className="no-scrollbar -mx-4 grid snap-x snap-mandatory auto-cols-[44%] grid-flow-col gap-4 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:auto-cols-[var(--tile)] sm:scroll-px-0 sm:px-0"
        >
          {children}
        </div>
        {!edge.start ? (
          <button type="button" aria-label={`Scroll ${title} back`} onClick={() => go(-1)} className={`${arrow} -left-3`}>
            <ChevronLeft className="size-6" strokeWidth={2.25} aria-hidden="true" />
          </button>
        ) : null}
        {!edge.end ? (
          <button type="button" aria-label={`Scroll ${title} forward`} onClick={() => go(1)} className={`${arrow} -right-3`}>
            <ChevronRight className="size-6" strokeWidth={2.25} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </section>
  );
}
