"use client";

import { CalendarDays, Gavel, Lock, Tag, TrendingDown } from "lucide-react";
import { useState } from "react";

import type { Format } from "@/components/seller/seller-data";
import { MAX_DAYS, curves, lengths, type Draft, type EndAction } from "@/components/seller/new/draft";

import { V10FieldGroup } from "./v10-field-group";
import { V10Option } from "./v10-option";
import { V10PlanPreview } from "./v10-plan-preview";
import { V10Segmented } from "./v10-segmented";
import { V10Suggested } from "./v10-suggested";
import { V10Switch } from "./v10-switch";
import { v } from "./v10-ui";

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

const label = "flex items-center gap-2 text-sm font-medium text-zinc-900";

// Step 3 of a listing in the v10 look: how it sells, the starting price or bid, how the price changes (Buy now),
// how long it stays up, and what happens if it doesn't sell; "Your plan" shows the result. When editing: `locked`
// says why the plan can't change, `restarts` warns that a new plan starts from today.
export function V10FormPrice({ d, set, ai, locked, restarts = false }: { d: Draft; set: (p: Partial<Draft>) => void; ai: Set<keyof Draft>; locked?: string; restarts?: boolean }) {
  const [today] = useState(() => Date.now());
  const end = today + d.days * DAY;
  const remove = d.endAction === "remove";
  const auction = d.format === "auction";

  if (locked) {
    return (
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900">Price</h2>
        <p role="status" className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-700">
          {locked}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">Set your price</h2>
      <p className="mt-1 text-sm text-zinc-500">Choose how it sells, what it starts at, and how long it stays up.</p>
      {restarts ? (
        <p role="status" className="mt-3 rounded-lg border border-(--w-tint-strong) bg-(--w-tint) px-3.5 py-2.5 text-sm font-medium text-(--w-brand-ink)">
          Saving a new price plan starts it again from today.
        </p>
      ) : null}

      <div className="mt-5 space-y-6">
        <V10FieldGroup title="How it sells">
          {(
            [
              { key: "buy", title: "Buy now", line: "A set price. Keep it firm or let it drop.", Icon: Tag },
              { key: "auction", title: "Auction", line: "People bid. The highest bid wins at the end.", Icon: Gavel },
            ] as { key: Format; title: string; line: string; Icon: typeof Tag }[]
          ).map((o) => (
            <V10Option key={o.key} name="format" title={o.title} line={o.line} Icon={o.Icon} on={d.format === o.key} onChange={() => set({ format: o.key })} />
          ))}
        </V10FieldGroup>

        <label className="block">
          <span className={label}>
            {auction ? "Starting bid" : "Starting price"}
            {ai.has("price") ? <V10Suggested /> : null}
          </span>
          <span className="relative mt-2 block max-w-[160px]">
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
              $
            </span>
            <input type="number" inputMode="numeric" min={1} max={999} value={d.price} onChange={(e) => set({ price: e.target.value })} placeholder="40" className={`${v.input} pl-7 tabular-nums`} />
          </span>
          {auction ? <span className="mt-1.5 block text-[13px] text-zinc-500">Bids go up from here.</span> : null}
        </label>

        {auction ? null : (
          <V10FieldGroup title="Price over time" cols={1}>
            {curves.map((c) => (
              <V10Option key={c.key} name="curve" title={c.name} line={c.line} Icon={c.key === "fixed" ? Lock : TrendingDown} on={d.curve === c.key} onChange={() => set({ curve: c.key })} />
            ))}
          </V10FieldGroup>
        )}

        {auction || d.curve === "fixed" ? null : (
          <div className="rounded-lg border border-zinc-200 p-3.5">
            <div className="flex items-center gap-4">
              <span className="flex-1">
                <span className="block text-sm font-medium text-zinc-900">Lowest price</span>
                <span className="text-[13px] text-zinc-500">Optional.</span>
              </span>
              <V10Switch on={d.useFloor} onChange={(x) => set({ useFloor: x })} label="Set a lowest price" />
            </div>
            {d.useFloor ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="relative block w-[120px]">
                  <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
                    $
                  </span>
                  <input type="number" inputMode="numeric" min={0} aria-label="Lowest price" value={d.floor} onChange={(e) => set({ floor: e.target.value })} className={`${v.input} pl-7 tabular-nums`} />
                </span>
                <span className="text-[13px] text-zinc-500">{remove ? "It won't drop below this." : "When it gets there, it turns free."}</span>
              </div>
            ) : (
              <p className="mt-2 text-[13px] text-zinc-500">No lowest price. It can drop all the way.</p>
            )}
          </div>
        )}

        <div>
          <p className="text-sm font-medium text-zinc-900">How long</p>
          <p className="mt-0.5 text-[13px] text-zinc-500">{auction ? "When bidding closes." : "When it turns free or comes down."}</p>
          <div className="mt-2">
            <V10Segmented<Length>
              label="How long"
              options={[...lengths.map((n) => ({ key: String(n), label: `${n} days` })), { key: "custom", label: "Custom" }]}
              value={d.customDays ? "custom" : String(d.days)}
              onChange={(x) => (x === "custom" ? set({ customDays: true }) : set({ days: Number(x), customDays: false }))}
            />
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-700">
            <CalendarDays className="size-4 text-zinc-500" aria-hidden="true" />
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
                  className={`${v.input} w-auto!`}
                />
                <span className="text-zinc-500">
                  {d.days} day{d.days === 1 ? "" : "s"}, up to {MAX_DAYS}
                </span>
              </>
            ) : (
              <span>
                Ends <span className="font-medium text-zinc-900">{dateOf(end)}</span>
              </span>
            )}
          </p>
        </div>

        <V10FieldGroup title={auction ? "If nobody bids" : "If it doesn't sell"}>
          {(
            [
              { key: "free", title: "Make it free", line: auction ? "Anyone can claim it at no cost." : "Someone can claim it for free." },
              { key: "remove", title: "Take it down", line: "The listing comes off the market." },
            ] as { key: EndAction; title: string; line: string }[]
          ).map((o) => (
            <V10Option key={o.key} name="end" title={o.title} line={o.line} on={d.endAction === o.key} onChange={() => set({ endAction: o.key })} />
          ))}
        </V10FieldGroup>

        <V10PlanPreview d={d} today={today} />
      </div>
    </div>
  );
}
