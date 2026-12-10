"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";

import type { Photo } from "./draft";

const MAX = 4;

// Step 1: up to four photos. Drag them in or tap to choose (the camera roll opens on phones). First one is the cover.
export function StepPhotos({ photos, onChange, intro }: { photos: Photo[]; onChange: (p: Photo[]) => void; intro?: string }) {
  const [over, setOver] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const fresh = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, MAX - photos.length)
      .map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
    if (fresh.length) onChange([...photos, ...fresh]);
  };

  const removeAt = (i: number) => {
    URL.revokeObjectURL(photos[i].url);
    onChange(photos.filter((_, j) => j !== i));
  };

  return (
    <div>
      <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink">Add photos</h2>
      <p className="mt-1 text-[15px] text-[#5c566b]">{intro ?? `Up to ${MAX}. The first one is the cover.`}</p>

      {photos.length < MAX ? (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`mt-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:border-plum sm:py-16 ${
            over ? "border-plum bg-[#f4eeff]" : "border-black/15 bg-[#fbfaf9] hover:border-plum"
          }`}
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-white ring-1 ring-black/[0.09]">
            <ImagePlus className="size-6 text-ink" aria-hidden="true" />
          </span>
          <span className="text-[17px] font-semibold text-ink">{photos.length ? "Add more" : "Choose photos"}</span>
          <span className="text-[14px] text-[#5c566b]">or drag them here</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      ) : null}

      {photos.length ? (
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
          {photos.map((p, i) => (
            <li key={p.url} className="relative aspect-square overflow-hidden rounded-xl bg-[#efece8]">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob: preview */}
              <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
              {i === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-ink">Cover</span>
              ) : null}
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => removeAt(i)}
                className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-black/60 text-white outline-none hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
