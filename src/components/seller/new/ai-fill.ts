import type { Suggestion } from "@/app/api/ai/listing/route";

import type { Photo } from "./draft";

export type { Suggestion };

// Shrink a photo to at most `max` px on the long side as a JPEG data URL, so uploads stay small and fast.
export async function shrink(url: string, max = 1024, quality = 0.82): Promise<string> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export type AiResult = { ok: true; suggestion: Suggestion } | { ok: false; reason: "not_configured" | "failed" };

// Send the photos to /api/ai/listing and get suggested fields back. Never throws: any problem is "failed",
// and the form carries on as a manual listing (docs/mvp.md: failed model calls fall back to a blank form).
export async function suggestFromPhotos(photos: Photo[]): Promise<AiResult> {
  try {
    const images = await Promise.all(photos.slice(0, 4).map((p) => shrink(p.url)));
    const res = await fetch("/api/ai/listing", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ images }),
    });
    const data = (await res.json().catch(() => ({}))) as { suggestion?: Suggestion; error?: string };
    if (res.ok && data.suggestion) return { ok: true, suggestion: data.suggestion };
    return { ok: false, reason: data.error === "not_configured" ? "not_configured" : "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
