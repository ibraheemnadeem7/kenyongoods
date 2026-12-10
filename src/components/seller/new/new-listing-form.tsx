"use client";

import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "../../market/market-store";
import type { SellerListing } from "../seller-data";
import { suggestFromPhotos } from "./ai-fill";
import { draftFrom, emptyDraft, floorOf, missing, planChanged, startOf, type Draft, type Photo } from "./draft";
import { StartChoice } from "./start-choice";
import { StepDetails } from "./step-details";
import { StepPhotos } from "./step-photos";
import { StepPrice } from "./step-price";
import { StepReview } from "./step-review";
import { Stepper } from "./stepper";
import { storePhotos } from "./store-photos";

type Mode = "ai" | "manual";

const failNote = {
  not_configured: "AI fill isn't switched on yet, so fill in the details yourself.",
  failed: "We couldn't read the photos this time. Fill in the details yourself.",
};

// /sell/new: first pick AI or manual, then four short steps. Nothing is published until the last button.
// AI mode: leaving the Photos step sends the photos to /api/ai/listing and pre-fills Details and Price;
// fields it filled show a "Suggested" tag until you change them. If AI fails, you carry on by hand.
// Edit mode (/sell/[id]/edit, `editing` set): same steps, filled in from the listing, opening on Details; the
// last button saves instead of publishing. The price plan is locked once an auction has bids or the item is free.
// Saving goes through the market store: Supabase (photos to Storage, the listing and the model's raw suggestion to the
// listings table) or, without Supabase keys, the sample data in this browser.
export function NewListingForm({ editing, now }: { editing?: SellerListing; now?: number }) {
  const [initial] = useState<Draft>(() => (editing ? draftFrom(editing, now ?? Date.now()) : emptyDraft));
  const [mode, setMode] = useState<Mode | null>(editing ? "manual" : null);
  const [d, setD] = useState<Draft>(initial);
  const [step, setStep] = useState(editing ? 1 : 0);
  const [reached, setReached] = useState(editing ? 3 : 0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [ai, setAi] = useState<Set<keyof Draft>>(new Set());
  const [aiFor, setAiFor] = useState<Photo[] | null>(null); // the photos the current suggestion was made from
  const [reading, setReading] = useState(false);
  const [note, setNote] = useState("");
  const { add, edit } = useMarket();
  const router = useRouter();

  // Any field you change stops being "Suggested".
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

  const next = () => {
    if (step === 3) return void publish();
    // AI mode: read the photos when leaving step 1, unless we already did for these exact photos.
    if (mode === "ai" && step === 0 && aiFor !== d.photos) return fillFromPhotos();
    go(step + 1);
  };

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
    router.push("/sell");
  };

  const blocker = missing(d, step);
  const nextLabel =
    step === 3 ? (editing ? "Save changes" : "Publish listing") : mode === "ai" && step === 0 && aiFor !== d.photos ? "Fill it in for me" : "Next";

  return (
    <div className="mx-auto max-w-[760px] pt-6 sm:pt-8">
      <Link href="/sell" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3f3a4b] outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-plum">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Your listings
      </Link>
      {editing ? <p className="mt-4 text-[15px] text-[#5c566b]">Editing <span className="font-semibold text-ink">{editing.title}</span></p> : null}

      {mode === null ? (
        <div className="mt-6">
          <StartChoice onPick={setMode} />
        </div>
      ) : (
        <>
          <div className="mt-5">
            <Stepper step={step} reached={reached} onStep={go} />
          </div>

          <div className="mt-8">
            {step === 0 ? (
              <StepPhotos
                photos={d.photos}
                onChange={(photos) => set({ photos })}
                intro={mode === "ai" ? "Clear photos of the whole item work best. Then AI fills in the rest." : undefined}
              />
            ) : null}
            {step === 1 ? <StepDetails d={d} set={set} ai={ai} note={note} /> : null}
            {step === 2 ? <StepPrice d={d} set={set} ai={ai} locked={locked} restarts={restarts} /> : null}
            {step === 3 ? <StepReview d={d} onEdit={go} editing={!!editing} /> : null}
          </div>

          {step === 0 && !editing ? (
            <button
              type="button"
              onClick={() => {
                setMode(mode === "ai" ? "manual" : "ai");
                setNote("");
              }}
              className="mt-6 text-[14px] font-medium text-[#3f3a4b] underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-plum"
            >
              {mode === "ai" ? "I'd rather fill it in myself" : "Let AI fill it in instead"}
            </button>
          ) : null}

          <div className="sticky bottom-0 z-20 -mx-4 mt-10 flex items-center gap-3 border-t border-black/[0.06] bg-white/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => go(step - 1)}
                className="flex h-12 items-center rounded-full px-5 text-[16px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum"
              >
                Back
              </button>
            ) : null}
            <p className="ml-auto hidden text-[14px] text-[#5c566b] sm:block" aria-live="polite">
              {reading ? "" : blocker}
            </p>
            <button
              type="button"
              disabled={!!blocker || reading || saving}
              onClick={next}
              className="ml-auto flex h-12 items-center gap-2 rounded-full bg-plum px-7 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-plum-hover focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#c9b8f0] sm:ml-0"
            >
              {reading ? (
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              ) : nextLabel === "Fill it in for me" ? (
                <Sparkles className="size-5" aria-hidden="true" />
              ) : null}
              {reading ? "Reading photos…" : saving ? "Saving…" : nextLabel}
            </button>
          </div>
          {blocker && !reading ? <p className="mt-2 text-right text-[13px] text-[#5c566b] sm:hidden">{blocker}</p> : null}
          {saveError ? (
            <p role="alert" className="mt-3 text-right text-[14px] text-[#9f1c1c]">
              {saveError}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
