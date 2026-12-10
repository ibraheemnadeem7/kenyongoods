"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

// A ticking "Ends in 13:18:00" badge next to a section title, in the v10 look. Over two days it reads "3d 4h".
export function V10Countdown({ to, label }: { to: number; label: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the clock after mount (no server time)
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  if (now === null || to <= now) return null;
  const s = Math.floor((to - now) / 1000);
  const d = Math.floor(s / 86400);
  const text = d >= 2 ? `${d}d ${Math.floor((s % 86400) / 3600)}h` : `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return (
    <span className="inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-md border border-red-200 bg-red-50 px-2 text-[12px] font-medium text-red-700">
      {label} <span className="tabular-nums">{text}</span>
    </span>
  );
}
