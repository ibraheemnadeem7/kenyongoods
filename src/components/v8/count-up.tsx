"use client";

import { useEffect, useState } from "react";

// A number that counts up from 0 when it first shows (the impact page's big counter). Screen readers get the
// final number straight away; people who ask for reduced motion see it without the count.
export function CountUp({ value, ms = 1400 }: { value: number; ms?: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = still ? 1 : Math.min(1, (t - start) / ms);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3)))); // ease out
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);

  return (
    <>
      <span aria-hidden="true">{shown.toLocaleString("en-US")}</span>
      <span className="sr-only">{value.toLocaleString("en-US")}</span>
    </>
  );
}
