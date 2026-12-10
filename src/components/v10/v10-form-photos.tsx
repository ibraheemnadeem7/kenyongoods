"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";

import type { Photo } from "@/components/seller/new/draft";

const MAX = 4;

// Step 1 of a listing in the v10 look: up to four photos. Drag them in or click to choose (the camera roll opens on
// phones). The first one is the cover.
export function V10FormPhotos({ photos, onChange, intro }: { photos: Photo[]; onChange: (p: Photo[]) => void; intro?: string }) {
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
    if (!photos[i].stored) URL.revokeObjectURL(photos[i].url);
    onChange(photos.filter((_, j) => j !== i));
  };

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">Add photos</h2>
      <p className="mt-1 text-sm text-zinc-500">{intro ?? `Up to ${MAX}. The first one is the cover.`}</p>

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
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-6 py-10 text-center transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-zinc-400/50 sm:py-14 ${
            over ? "border-(--w-brand) bg-(--w-tint)" : "border-zinc-300 bg-zinc-50/60 hover:bg-zinc-50"
          }`}
        >
          <span className="mb-1 flex size-10 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-xs">
            <ImagePlus className="size-5 text-zinc-600" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium text-zinc-900">{photos.length ? "Add more photos" : "Choose photos"}</span>
          <span className="text-[13px] text-zinc-500">or drag them here</span>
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
        <ul className="mt-5 flex flex-wrap gap-3">
          {photos.map((p, i) => (
            <li key={p.url} className="relative size-24 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: preview */}
              <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
              {i === 0 ? <span className="absolute bottom-1.5 left-1.5 inline-flex h-5 items-center rounded-md bg-zinc-900/80 px-1.5 text-[11px] font-medium text-white">Cover</span> : null}
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => removeAt(i)}
                className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-xs outline-none hover:bg-zinc-100 focus-visible:ring-[3px] focus-visible:ring-zinc-400/50"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
