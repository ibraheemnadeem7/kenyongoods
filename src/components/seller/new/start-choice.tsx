import { PencilLine, Sparkles } from "lucide-react";

// First screen of New listing: let AI fill it in from the photos, or type it yourself.
export function StartChoice({ onPick }: { onPick: (mode: "ai" | "manual") => void }) {
  const card =
    "group flex flex-col items-start rounded-3xl bg-white p-6 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 sm:p-8";
  return (
    <div>
      <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">New listing</h1>
      <p className="mt-1 text-[15px] text-[#5c566b]">How do you want to start?</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
        <button type="button" onClick={() => onPick("ai")} className={`${card} ring-2 ring-plum hover:shadow-[0_10px_30px_rgba(109,40,217,0.15)]`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-[#ede5ff] text-plum">
            <Sparkles className="size-7" aria-hidden="true" />
          </span>
          <span className="mt-6 text-[22px] font-semibold tracking-[-0.02em] text-ink">Fill it in for me</span>
          <span className="mt-2 text-[15px] leading-relaxed text-[#3f3a4b]">
            Add photos. AI suggests the title, details and price. You check it all.
          </span>
          <span className="mt-6 rounded-full bg-[#ede5ff] px-3 py-1 text-[13px] font-semibold text-[#5b21b6]">Fastest</span>
        </button>

        <button type="button" onClick={() => onPick("manual")} className={`${card} ring-1 ring-black/[0.12] hover:ring-black/30`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-[#f3f1ee] text-ink">
            <PencilLine className="size-7" aria-hidden="true" />
          </span>
          <span className="mt-6 text-[22px] font-semibold tracking-[-0.02em] text-ink">I&rsquo;ll fill it in myself</span>
          <span className="mt-2 text-[15px] leading-relaxed text-[#3f3a4b]">Add photos, then type the details.</span>
        </button>
      </div>
    </div>
  );
}
