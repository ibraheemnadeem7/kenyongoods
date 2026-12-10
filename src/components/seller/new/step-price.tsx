"use client";

import { CalendarDays, Gavel, Lock, Tag, TrendingDown } from "lucide-react";
import { useState } from "react";

import type { Format } from "../seller-data";
import { MAX_DAYS, curves, lengths, type Draft, type EndAction } from "./draft";
import type { Curve } from "@/lib/market/price-schedule";
import { OptionCards } from "./option-cards";
import { PlanPreview } from "./plan-preview";
import { Segmented } from "./segmented";
import { SettingRow } from "./setting-row";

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

const formats = [
  { key: "buy" as const, title: "Buy now", line: "A set price. Keep it firm or let it drop.", Icon: Tag },
  { key: "auction" as const, title: "Auction", line: "People bid. The highest bid wins at the end.", Icon: Gavel },
];

const endOptions = (auction: boolean) => [
  { key: "free" as const, title: "Make it free", line: auction ? "Anyone can claim it at no cost." : "Someone can claim it for free." },
  { key: "remove" as const, title: "Take it down", line: "The listing comes off the market." },
];

type Length = number | "custom";

// Step 3: the price plan, as one row per setting. How it sells (Buy now or Auction), the starting price or bid,
// how long it stays up, and what happens if it doesn't sell. Buy now also picks how fast it drops and an
// optional lowest price. "Your plan" at the bottom draws the result.
// When editing: `locked` explains why the plan can't change (an auction with bids, a listing that turned free),
// and `restarts` warns that saving a new plan starts it again from today.
export function StepPrice({
  d,
  set,
  ai,
  locked,
  restarts = false,
}: {
  d: Draft;
  set: (p: Partial<Draft>) => void;
  ai: Set<keyof Draft>;
  locked?: string;
  restarts?: boolean;
}) {
  const [today] = useState(() => Date.now());
  const end = today + d.days * DAY;
  const remove = d.endAction === "remove";
  const auction = d.format === "auction";

  if (locked) {
    return (
      <div>
        <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">Price</h2>
        <p role="status" className="mt-6 rounded-2xl bg-[#f7f6f4] px-4 py-3 text-[15px] text-[#3f3a4b]">
          {locked}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">Set your price</h2>
      <p className="mt-1 text-[15px] text-[#5c566b]">Choose how it sells, what it starts at, and how long it stays up.</p>
      {restarts ? (
        <p role="status" className="mt-4 rounded-xl bg-[#fff6db] px-4 py-3 text-[14px] text-[#6b4e00]">
          Saving a new price plan starts it again from today.
        </p>
      ) : null}

      <div className="mt-6">
        <SettingRow label="How it sells">
          <OptionCards<Format> label="How it sells" options={formats} value={d.format} onChange={(v) => set({ format: v })} />
        </SettingRow>

        <SettingRow
          as="label"
          label={auction ? "Starting bid" : "Starting price"}
          hint={auction ? "Bids go up from here." : undefined}
          suggested={ai.has("price")}
        >
          <span className="flex h-12 w-full max-w-[180px] items-center rounded-xl bg-white px-4 ring-1 ring-black/15 focus-within:ring-2 focus-within:ring-plum">
            <span className="text-[18px] font-semibold text-[#5c566b]" aria-hidden="true">
              $
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              value={d.price}
              onChange={(e) => set({ price: e.target.value })}
              placeholder="40"
              className="w-full bg-transparent pl-1.5 text-[18px] font-semibold tabular-nums text-ink outline-none placeholder:text-[#c9c4bd]"
            />
          </span>
        </SettingRow>

        {auction ? null : (
          <>
            <SettingRow label="Price over time">
              <OptionCards<Curve>
                label="Price over time"
                options={curves.map((c) => ({ key: c.key, title: c.name, line: c.line, Icon: c.key === "fixed" ? Lock : TrendingDown }))}
                value={d.curve}
                onChange={(v) => set({ curve: v })}
              />
            </SettingRow>

            {d.curve === "fixed" ? null : (
              <SettingRow label="Lowest price" hint="Optional.">
                <span className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={d.useFloor}
                    aria-label="Set a lowest price"
                    onClick={() => set({ useFloor: !d.useFloor })}
                    className={`relative h-7 w-12 shrink-0 rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 ${
                      d.useFloor ? "bg-plum" : "bg-[#d9d5cf]"
                    }`}
                  >
                    <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-[left] ${d.useFloor ? "left-6" : "left-1"}`} />
                  </button>
                  {d.useFloor ? (
                    <>
                      <span className="flex h-11 w-28 items-center rounded-xl bg-white px-3.5 ring-1 ring-black/15 focus-within:ring-2 focus-within:ring-plum">
                        <span className="text-[16px] text-[#5c566b]" aria-hidden="true">
                          $
                        </span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          aria-label="Lowest price"
                          value={d.floor}
                          onChange={(e) => set({ floor: e.target.value })}
                          className="w-full bg-transparent pl-1 text-[16px] tabular-nums text-ink outline-none"
                        />
                      </span>
                      <span className="text-[14px] text-[#5c566b]">{remove ? "It won't drop below this." : "When it gets there, it turns free."}</span>
                    </>
                  ) : (
                    <span className="text-[14px] text-[#5c566b]">No lowest price. It can drop all the way.</span>
                )}
              </span>
            </SettingRow>
            )}
          </>
        )}

        <SettingRow label="How long" hint={auction ? "When bidding closes." : "When it turns free or comes down."}>
          <Segmented<Length>
            label="How long"
            options={[...lengths.map((n) => ({ key: n as Length, label: `${n} days` })), { key: "custom" as const, label: "Custom" }]}
            value={d.customDays ? "custom" : d.days}
            onChange={(v) => (v === "custom" ? set({ customDays: true }) : set({ days: v, customDays: false }))}
          />
          <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-[#3f3a4b]">
            <CalendarDays className="size-4 text-[#5c566b]" aria-hidden="true" />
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
                  className="h-10 rounded-lg bg-white px-3 text-[15px] text-ink ring-1 ring-black/15 outline-none focus:ring-2 focus:ring-plum"
                />
                <span className="text-[#5c566b]">
                  {d.days} day{d.days === 1 ? "" : "s"}, up to {MAX_DAYS}
                </span>
              </>
            ) : (
              <span>
                Ends <span className="font-semibold text-ink">{dateOf(end)}</span>
              </span>
            )}
          </span>
        </SettingRow>

        <SettingRow label={auction ? "If nobody bids" : "If it doesn't sell"}>
          <OptionCards<EndAction>
            label={auction ? "If nobody bids" : "If it doesn't sell"}
            options={endOptions(auction)}
            value={d.endAction}
            onChange={(v) => set({ endAction: v })}
          />
        </SettingRow>

        <div className="border-t border-black/[0.07] pt-6">
          <PlanPreview d={d} today={today} />
        </div>
      </div>
    </div>
  );
}
