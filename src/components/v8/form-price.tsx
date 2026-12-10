"use client";

import { CalendarDays, Gavel, Lock, Tag, TrendingDown } from "lucide-react";
import { useState } from "react";

import type { Format } from "@/components/seller/seller-data";
import { MAX_DAYS, curves, lengths, type Draft, type EndAction } from "@/components/seller/new/draft";

import { FormGroup } from "./form-group";
import { OptionRow } from "./option-row";
import { PlanPreview } from "./plan-preview";
import { Segmented } from "./segmented";
import { ToggleSwitch } from "./toggle-switch";
import { ui } from "./ui";

const DAY = 86_400_000;
const dateOf = (ms: number) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (ms: number) => {
  const t = new Date(ms);
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
};
// Whole days from today (local midnight) to a "YYYY-MM-DD" date.
const daysUntil = (iso: string) => {
  const [y, m, dd] = iso.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, dd).getTime() - today.getTime()) / DAY);
};

type Length = string; // "7", "14", "21", "30" or "custom"

// Step 3: the price plan (docs/feature-inventory.md 4.4). How it sells, the starting price or bid, how the price
// changes (Buy now), how long it stays up, and what happens if it doesn't sell; "Your plan" shows the result.
// When editing: `locked` says why the plan can't change, `restarts` warns that a new plan starts from today.
export function FormPrice({ d, set, ai, locked, restarts = false }: { d: Draft; set: (p: Partial<Draft>) => void; ai: Set<keyof Draft>; locked?: string; restarts?: boolean }) {
  const [today] = useState(() => Date.now());
  const end = today + d.days * DAY;
  const remove = d.endAction === "remove";
  const auction = d.format === "auction";

  if (locked) {
    return (
      <div>
        <h2 className={ui.h2}>Price</h2>
        <p role="status" className="mt-4 rounded-km-input bg-km-fill px-4 py-3 text-[16px] text-km-text-2">
          {locked}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className={ui.h2}>Set your price</h2>
      <p className={`mt-1 ${ui.sub}`}>Choose how it sells, what it starts at, and how long it stays up.</p>
      {restarts ? (
        <p role="status" className="mt-4 rounded-km-input bg-km-promo px-4 py-3 text-[14px] font-medium">
          Saving a new price plan starts it again from today.
        </p>
      ) : null}

      <div className="mt-6 space-y-8">
        <FormGroup title="How it sells" sub="Choose one">
          {(
            [
              { key: "buy", title: "Buy now", line: "A set price. Keep it firm or let it drop.", Icon: Tag },
              { key: "auction", title: "Auction", line: "People bid. The highest bid wins at the end.", Icon: Gavel },
            ] as { key: Format; title: string; line: string; Icon: typeof Tag }[]
          ).map((o) => (
            <OptionRow key={o.key} name="format" title={o.title} line={o.line} Icon={o.Icon} on={d.format === o.key} onChange={() => set({ format: o.key })} />
          ))}
        </FormGroup>

        <label className="block">
          <span className={ui.label}>
            {auction ? "Starting bid" : "Starting price"}
            {ai.has("price") ? <span className="ml-2 inline-flex h-5 items-center rounded-km-badge bg-km-green px-1.5 text-[12px] font-medium text-white">Suggested</span> : null}
          </span>
          <span className="relative block max-w-[200px]">
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-[16px] text-km-text-3">
              $
            </span>
            <input type="number" inputMode="numeric" min={1} max={999} value={d.price} onChange={(e) => set({ price: e.target.value })} placeholder="40" className={`${ui.input} pl-8 tabular-nums`} />
          </span>
          {auction ? <span className={ui.hint}>Bids go up from here.</span> : null}
        </label>

        {auction ? null : (
          <FormGroup title="Price over time" sub="Choose one">
            {curves.map((c) => (
              <OptionRow key={c.key} name="curve" title={c.name} line={c.line} Icon={c.key === "fixed" ? Lock : TrendingDown} on={d.curve === c.key} onChange={() => set({ curve: c.key })} />
            ))}
          </FormGroup>
        )}

        {auction || d.curve === "fixed" ? null : (
          <div>
            <div className="flex items-center gap-4">
              <span className="flex-1">
                <span className="block font-km-display text-[20px] font-bold">Lowest price</span>
                <span className="text-[14px] text-km-text-2">Optional.</span>
              </span>
              <ToggleSwitch on={d.useFloor} onChange={(v) => set({ useFloor: v })} label="Set a lowest price" />
            </div>
            {d.useFloor ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="relative block w-[140px]">
                  <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] text-km-text-3">
                    $
                  </span>
                  <input type="number" inputMode="numeric" min={0} aria-label="Lowest price" value={d.floor} onChange={(e) => set({ floor: e.target.value })} className={`${ui.input} mt-0 pl-8 tabular-nums`} />
                </span>
                <span className="text-[14px] text-km-text-3">{remove ? "It won't drop below this." : "When it gets there, it turns free."}</span>
              </div>
            ) : (
              <p className="mt-2 text-[14px] text-km-text-3">No lowest price. It can drop all the way.</p>
            )}
          </div>
        )}

        <div>
          <p className="font-km-display text-[20px] font-bold">How long</p>
          <p className="text-[14px] text-km-text-2">{auction ? "When bidding closes." : "When it turns free or comes down."}</p>
          <div className="mt-3">
            <Segmented<Length>
              label="How long"
              options={[...lengths.map((n) => ({ key: String(n), label: `${n} days` })), { key: "custom", label: "Custom" }]}
              value={d.customDays ? "custom" : String(d.days)}
              onChange={(v) => (v === "custom" ? set({ customDays: true }) : set({ days: Number(v), customDays: false }))}
            />
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-[16px]">
            <CalendarDays className="size-5" aria-hidden="true" />
            {d.customDays ? (
              <>
                <span>Ends on</span>
                <input
                  type="date"
                  aria-label="End date"
                  value={isoDay(end)}
                  min={isoDay(today + DAY)}
                  max={isoDay(today + MAX_DAYS * DAY)}
                  onChange={(e) => e.target.value && set({ days: Math.min(MAX_DAYS, Math.max(1, daysUntil(e.target.value))) })}
                  className="h-11 rounded-km-input bg-km-fill px-3 text-[16px] outline-none focus-visible:outline-2 focus-visible:outline-km-ink"
                />
                <span className="text-km-text-3">
                  · {d.days} day{d.days === 1 ? "" : "s"}, up to {MAX_DAYS}
                </span>
              </>
            ) : (
              <span>
                Ends <span className="font-medium">{dateOf(end)}</span>
              </span>
            )}
          </p>
        </div>

        <FormGroup title={auction ? "If nobody bids" : "If it doesn't sell"} sub="Choose one">
          {(
            [
              { key: "free", title: "Make it free", line: auction ? "Anyone can claim it at no cost." : "Someone can claim it for free." },
              { key: "remove", title: "Take it down", line: "The listing comes off the market." },
            ] as { key: EndAction; title: string; line: string }[]
          ).map((o) => (
            <OptionRow key={o.key} name="end" title={o.title} line={o.line} on={d.endAction === o.key} onChange={() => set({ endAction: o.key })} />
          ))}
        </FormGroup>

        <PlanPreview d={d} today={today} />
      </div>
    </div>
  );
}
