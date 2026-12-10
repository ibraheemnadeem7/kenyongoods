"use client";

import { ImagePlus, X } from "lucide-react";
import { useState } from "react";

import type { Photo } from "@/components/seller/new/draft";

import { ui } from "./ui";

const MAX = 4;

// Step 1: up to four photos (docs/feature-inventory.md 4.4). Drag them in or tap to choose (the camera roll opens
// on phones). The first one is the cover.
export function FormPhotos({ photos, onChange, intro }: { photos: Photo[]; onChange: (p: Photo[]) => void; intro?: string }) {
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
      <h2 className={ui.h2}>Add photos</h2>
      <p className={`mt-1 ${ui.sub}`}>{intro ?? `Up to ${MAX}. The first one is the cover.`}</p>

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
          className={`mt-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-km-panel border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:border-km-ink sm:py-16 ${
            over ? "border-km-ink bg-km-fill" : "border-km-line hover:border-km-ink"
          }`}
        >
          <ImagePlus className="size-8" aria-hidden="true" />
          <span className="text-[16px] font-medium">{photos.length ? "Add more" : "Choose photos"}</span>
          <span className={ui.meta}>or drag them here</span>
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
        <ul className="mt-6 flex flex-wrap gap-3">
          {photos.map((p, i) => (
            <li key={p.url} className="relative size-24 overflow-hidden rounded-km-input bg-km-fill">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: preview */}
              <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
              {i === 0 ? <span className="absolute bottom-1.5 left-1.5 inline-flex h-5 items-center rounded-km-badge bg-km-button px-1.5 text-[12px] font-medium text-white">Cover</span> : null}
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => removeAt(i)}
                className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-white shadow-km-float outline-none focus-visible:outline-2 focus-visible:outline-km-ink"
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
