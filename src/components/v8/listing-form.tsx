"use client";

import { Loader2, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useMarket } from "@/components/market/market-store";
import { suggestFromPhotos } from "@/components/seller/new/ai-fill";
import { draftFrom, emptyDraft, floorOf, missing, planChanged, startOf, type Draft, type Photo } from "@/components/seller/new/draft";
import { storePhotos } from "@/components/seller/new/store-photos";
import type { SellerListing } from "@/components/seller/seller-data";

import { FormDetails } from "./form-details";
import { FormPhotos } from "./form-photos";
import { FormPrice } from "./form-price";
import { FormReview } from "./form-review";
import { FormStart } from "./form-start";
import { ui } from "./ui";

type Mode = "ai" | "manual";
const stepNames = ["Photos", "Details", "Price", "Review"];

const failNote = {
  not_configured: "We can't fill it in for you yet, so fill in the details yourself.",
  failed: "We couldn't read the photos this time. Fill in the details yourself.",
};

// /sell/new and /sell/[id]/edit (docs/feature-inventory.md 4.4, docs/theme-spec-v8.md section 6). First pick AI or
// manual, then four steps; nothing is published until the last button. AI mode: leaving Photos sends them to
// /api/ai/listing and fills Details and Price ("Suggested" until changed); if AI fails, carry on by hand.
// Edit mode opens on Details and saves instead of publishing; the plan is locked once an auction has bids or the
// item is free. Saving goes through the market store (Supabase, or the browser's sample data).
export function ListingForm({ editing, now }: { editing?: SellerListing; now?: number }) {
  const [initial] = useState<Draft>(() => (editing ? draftFrom(editing, now ?? Date.now()) : emptyDraft));
  const [mode, setMode] = useState<Mode | null>(editing ? "manual" : null);
  const [d, setD] = useState<Draft>(initial);
  const [step, setStep] = useState(editing ? 1 : 0);
  const [reached, setReached] = useState(editing ? 3 : 0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [ai, setAi] = useState<Set<keyof Draft>>(new Set());
  const [aiFor, setAiFor] = useState<Photo[] | null>(null); // the photos the current suggestion came from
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

  const next = () => {
    if (step === 3) return void publish();
    // AI mode: read the photos when leaving step 1, unless we already did for these exact photos.
    if (mode === "ai" && step === 0 && aiFor !== d.photos) return void fillFromPhotos();
    go(step + 1);
  };

  const blocker = missing(d, step);
  const aiNext = mode === "ai" && step === 0 && aiFor !== d.photos;
  const nextLabel = step === 3 ? (editing ? "Save changes" : "Publish listing") : aiNext ? "Fill it in for me" : "Next";
  const title = editing ? "Edit listing" : "New listing";

  return (
    <div className="mx-auto max-w-[720px]">
      {/* Top bar: close, title, step count, and a four-part progress bar. */}
      <div className="z-20 -mx-4 bg-white px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-16">
        <div className="flex h-14 items-center gap-2">
          <Link href="/sell" aria-label="Close and go back to your listings" className="-ml-2 flex size-11 items-center justify-center rounded-full outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink">
            <X className="size-6" aria-hidden="true" />
          </Link>
          <p className="min-w-0 flex-1 truncate text-center text-[16px] font-medium">{editing ? `Editing ${editing.title}` : title}</p>
          <p className="w-24 text-right text-[14px] text-km-text-3">{mode ? `Step ${step + 1} of 4` : ""}</p>
        </div>
        {mode ? (
          <ol aria-label="Steps" className="grid grid-cols-4 gap-1 pb-3">
            {stepNames.map((name, i) => {
              const can = i <= reached && i !== step;
              return (
                <li key={name}>
                  <button
                    type="button"
                    disabled={!can}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => go(i)}
                    className="group block w-full text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink"
                  >
                    <span className={`block h-1 rounded-full ${i <= step ? "bg-km-ink" : "bg-km-fill-strong"}`} />
                    <span className={`mt-1.5 hidden text-[12px] sm:block ${i === step ? "font-medium text-km-ink" : "text-km-text-3"} ${can ? "group-hover:underline" : ""}`}>{name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>

      <div className="pb-8 pt-4">
        {mode === null ? (
          <FormStart onPick={setMode} />
        ) : (
          <>
            {step === 0 ? <FormPhotos photos={d.photos} onChange={(photos) => set({ photos })} intro={mode === "ai" ? "Clear photos of the whole item work best. Then we fill in the rest." : undefined} /> : null}
            {step === 1 ? <FormDetails d={d} set={set} ai={ai} note={note} /> : null}
            {step === 2 ? <FormPrice d={d} set={set} ai={ai} locked={locked} restarts={restarts} /> : null}
            {step === 3 ? <FormReview d={d} onEdit={go} editing={!!editing} /> : null}

            {step === 0 && !editing ? (
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "ai" ? "manual" : "ai");
                  setNote("");
                }}
                className={`mt-6 h-11 text-[16px] ${ui.textLink}`}
              >
                {mode === "ai" ? "I'd rather fill it in myself" : "Let us fill it in instead"}
              </button>
            ) : null}
          </>
        )}
      </div>

      {mode ? (
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-km-line bg-white px-4 py-3 sm:mx-0 sm:px-0">
          {saveError ? (
            <p role="alert" className={`mb-2 ${ui.error}`}>
              {saveError}
            </p>
          ) : null}
          <p aria-live="polite" className="mb-2 min-h-5 text-[14px] text-km-text-3">
            {reading ? "" : blocker}
          </p>
          <div className="flex items-center gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className={ui.secondaryPill}>
                Back
              </button>
            ) : null}
            <button type="button" disabled={!!blocker || reading || saving} onClick={next} className={`${ui.primaryBar} flex-1`}>
              {reading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : nextLabel === "Fill it in for me" ? <Sparkles className="size-5" aria-hidden="true" /> : null}
              {reading ? "Reading photos…" : saving ? "Saving…" : nextLabel}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
