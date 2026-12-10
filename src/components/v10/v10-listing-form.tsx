"use client";

import { Loader2, PenLine, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { suggestFromPhotos } from "@/components/seller/new/ai-fill";
import { draftFrom, emptyDraft, floorOf, missing, planChanged, startOf, type Draft, type Photo } from "@/components/seller/new/draft";
import { storePhotos } from "@/components/seller/new/store-photos";
import type { SellerListing } from "@/components/seller/seller-data";

import { useV10Base } from "./use-v10-base";
import { V10FormDetails } from "./v10-form-details";
import { V10FormPhotos } from "./v10-form-photos";
import { V10FormPrice } from "./v10-form-price";
import { V10FormReview } from "./v10-form-review";
import { v } from "./v10-ui";

type Mode = "ai" | "manual";
const stepNames = ["Photos", "Details", "Price", "Review"];
const failNote = {
  not_configured: "We can't fill it in for you yet, so fill in the details yourself.",
  failed: "We couldn't read the photos this time. Fill in the details yourself.",
};

// /v2/sell/new and /v2/sell/[id]/edit in the v10 look (same steps and rules as v8/listing-form.tsx): pick "fill it in
// for me" or by hand, then Photos, Details, Price, Review; nothing is published until the last button. Every
// screen is v10's own: the start choice, the four steps (v10-form-*.tsx), the step bar and the bottom bar. Publishing or saving goes back to /v2/sell.
export function V10ListingForm({ editing, now }: { editing?: SellerListing; now?: number }) {
  const base = useV10Base();
  const [initial] = useState<Draft>(() => (editing ? draftFrom(editing, now ?? Date.now()) : emptyDraft));
  const [mode, setMode] = useState<Mode | null>(editing ? "manual" : null);
  const [d, setD] = useState<Draft>(initial);
  const [step, setStep] = useState(editing ? 1 : 0);
  const [reached, setReached] = useState(editing ? 3 : 0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [ai, setAi] = useState<Set<keyof Draft>>(new Set());
  const [aiFor, setAiFor] = useState<Photo[] | null>(null);
  const [reading, setReading] = useState(false);
  const [note, setNote] = useState("");
  const { add, edit } = useMarket();
  const router = useRouter();

  const set = (p: Partial<Draft>) => {
    setD((x) => ({ ...x, ...p }));
    setAi((s) => {
      const keys = Object.keys(p) as (keyof Draft)[];
      if (!keys.some((k) => s.has(k))) return s;
      const next = new Set(s);
      keys.forEach((k) => next.delete(k));
      return next;
    });
  };

  const go = (s: number) => {
    setStep(s);
    setReached((r) => Math.max(r, s));
    window.scrollTo({ top: 0 });
  };

  async function fillFromPhotos() {
    setReading(true);
    setNote("");
    const r = await suggestFromPhotos(d.photos);
    setReading(false);
    setAiFor(d.photos);
    if (r.ok) {
      const s = r.suggestion;
      const isBook = s.category === "books";
      setD((x) => ({
        ...x,
        title: s.title,
        category: s.category,
        condition: s.condition,
        description: s.description,
        price: String(s.price),
        where: isBook ? s.course_code : x.category === "books" ? "" : x.where,
        aiRaw: s,
      }));
      const filled: (keyof Draft)[] = ["title", "category", "condition", "price"];
      if (s.description) filled.push("description");
      if (isBook && s.course_code) filled.push("where");
      setAi(new Set(filled));
    } else {
      setNote(failNote[r.reason]);
    }
    go(1);
  }

  const locked = !editing
    ? undefined
    : editing.bids.length
      ? `Bidding has started (${editing.bids.length} bid${editing.bids.length === 1 ? "" : "s"}), so the starting bid and end date can't change. You can still edit the photos and details.`
      : editing.status !== "active"
        ? "This listing is free now, so it has no price plan. To sell it again, use Undo free on Your listings."
        : undefined;
  const restarts = !!editing && !locked && planChanged(initial, d);

  const publish = async () => {
    setSaving(true);
    setSaveError("");
    const input = {
      title: d.title.trim(),
      category: d.category!,
      condition: d.condition!,
      where: d.where.trim(),
      description: d.description.trim(),
      photos: await storePhotos(d.photos),
      format: d.format,
      startPrice: startOf(d),
      floor: d.format === "auction" ? 0 : floorOf(d),
      curve: d.curve,
      afterEnd: d.endAction,
      aiRaw: d.aiRaw,
    };
    const err = editing ? await edit(editing.id, input, { restart: restarts, days: d.days !== initial.days ? d.days : null }) : await add(input, d.days);
    if (err) {
      setSaveError(err);
      setSaving(false);
      return;
    }
    router.push(`${base}/sell`);
  };

  const next = () => {
    if (step === 3) return void publish();
    if (mode === "ai" && step === 0 && aiFor !== d.photos) return void fillFromPhotos();
    go(step + 1);
  };

  const blocker = missing(d, step);
  const aiNext = mode === "ai" && step === 0 && aiFor !== d.photos;
  const nextLabel = step === 3 ? (editing ? "Save changes" : "Publish listing") : aiNext ? "Fill it in for me" : "Next";

  return (
    <div className="mx-auto max-w-[45rem]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{editing ? `Edit ${editing.title}` : "New listing"}</h1>
          <p className="mt-1 text-sm text-zinc-500">{mode ? `Step ${step + 1} of 4 · ${stepNames[step]}` : "Pick how you want to start."}</p>
        </div>
        <Link href={`${base}/sell`} aria-label="Close and go back to your listings" className={`${v.btn} ${v.ghost} size-9`}>
          <X aria-hidden="true" />
        </Link>
      </div>

      {mode ? (
        <ol aria-label="Steps" className="mt-4 grid grid-cols-4 gap-2">
          {stepNames.map((name, i) => {
            const can = i <= reached && i !== step;
            return (
              <li key={name}>
                <button
                  type="button"
                  disabled={!can}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => go(i)}
                  className={`group block w-full text-left ${v.focus}`}
                >
                  <span className={`block h-1 rounded-full ${i <= step ? "bg-(--w-brand)" : "bg-zinc-200"}`} />
                  <span
                    className={`mt-1.5 hidden text-xs sm:block ${i === step ? "font-medium text-zinc-900" : "text-zinc-500"} ${can ? "group-hover:underline" : ""}`}
                  >
                    {name}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      ) : null}

      <div className={`${v.card} mt-6 p-5 sm:p-6`}>
        {mode === null ? (
          <div className="grid gap-3">
            {[
              {
                key: "ai" as const,
                icon: <Sparkles aria-hidden="true" />,
                title: "Fill it in for me",
                tag: "Fastest",
                line: "Add photos. We suggest the title, details and price. You check it all.",
              },
              {
                key: "manual" as const,
                icon: <PenLine aria-hidden="true" />,
                title: "I'll fill it in myself",
                tag: null,
                line: "Add photos, then type the details.",
              },
            ].map((o) => (
              <button
                key={o.key}
                type="button"
                onClick={() => setMode(o.key)}
                className={`flex w-full items-start gap-3 rounded-lg border border-zinc-200 p-4 text-left transition-colors hover:bg-zinc-50 ${v.focus}`}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 [&_svg]:size-4">
                  {o.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {o.title}
                    {o.tag ? <span className={`${v.badge} border-green-200 bg-green-50 text-green-700`}>{o.tag}</span> : null}
                  </span>
                  <span className="mt-0.5 block text-sm text-zinc-500">{o.line}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <>
            {step === 0 ? (
              <V10FormPhotos
                photos={d.photos}
                onChange={(photos) => set({ photos })}
                intro={mode === "ai" ? "Clear photos of the whole item work best. Then we fill in the rest." : undefined}
              />
            ) : null}
            {step === 1 ? <V10FormDetails d={d} set={set} ai={ai} note={note} /> : null}
            {step === 2 ? <V10FormPrice d={d} set={set} ai={ai} locked={locked} restarts={restarts} /> : null}
            {step === 3 ? <V10FormReview d={d} onEdit={go} editing={!!editing} /> : null}
            {step === 0 && !editing ? (
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "ai" ? "manual" : "ai");
                  setNote("");
                }}
                className={`mt-6 rounded-sm text-sm font-medium underline underline-offset-4 ${v.focus}`}
              >
                {mode === "ai" ? "I'd rather fill it in myself" : "Let us fill it in instead"}
              </button>
            ) : null}
          </>
        )}
      </div>

      {mode ? (
        <div className="sticky bottom-0 z-20 -mx-4 mt-4 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-4">
          {saveError ? (
            <p role="alert" className="mb-2 text-sm font-medium text-red-600">
              {saveError}
            </p>
          ) : null}
          {blocker && !reading ? (
            <p aria-live="polite" className="mb-2 text-xs text-zinc-500">
              {blocker}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className={`${v.btn} ${v.outline} ${v.md}`}>
                Back
              </button>
            ) : null}
            <button type="button" disabled={!!blocker || reading || saving} onClick={next} className={`${v.btn} ${v.primary} h-10 flex-1 px-4`}>
              {reading ? <Loader2 className="animate-spin" aria-hidden="true" /> : nextLabel === "Fill it in for me" ? <Sparkles aria-hidden="true" /> : null}
              {reading ? "Reading photos…" : saving ? "Saving…" : nextLabel}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
