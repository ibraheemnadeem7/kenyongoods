import Image from "next/image";

// First screen of New listing (docs/feature-inventory.md 4.4): let AI fill it in from the photos, or type it yourself.
export function FormStart({ onPick }: { onPick: (mode: "ai" | "manual") => void }) {
  const card =
    "flex w-full items-start gap-4 rounded-km-panel border border-km-line p-6 text-left outline-none transition-colors hover:border-km-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink";
  return (
    <div>
      <h1 className="font-km-display text-[28px] font-bold leading-9 tracking-[-0.02em] sm:text-[32px]">New listing</h1>
      <p className="mt-1 text-[16px] text-km-text-2">How do you want to start?</p>
      <div className="mt-6 grid gap-4">
        <button type="button" onClick={() => onPick("ai")} className={card}>
          <Image src="/categories/electronics.svg" alt="" width={40} height={40} className="size-10" unoptimized />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 font-km-display text-[20px] font-bold">
              Fill it in for me
              <span className="inline-flex h-5 items-center rounded-km-badge bg-km-green px-1.5 font-km text-[12px] font-medium text-white">Fastest</span>
            </span>
            <span className="mt-1 block text-[14px] text-km-text-3">Add photos. We suggest the title, details and price. You check it all.</span>
          </span>
        </button>
        <button type="button" onClick={() => onPick("manual")} className={card}>
          <Image src="/categories/books.svg" alt="" width={40} height={40} className="size-10" unoptimized />
          <span className="min-w-0 flex-1">
            <span className="block font-km-display text-[20px] font-bold">I&rsquo;ll fill it in myself</span>
            <span className="mt-1 block text-[14px] text-km-text-3">Add photos, then type the details.</span>
          </span>
        </button>
      </div>
    </div>
  );
}
