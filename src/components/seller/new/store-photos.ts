import { shrink } from "./ai-fill";
import type { Photo } from "./draft";

// Turn the form's photos into what a listing keeps: photos from a saved listing stay as they were; new ones
// (blob: previews, gone after a reload) become small JPEG data URLs, which the market store uploads to Storage
// (or, in sample mode, keeps in the browser).
export async function storePhotos(photos: Photo[]): Promise<string[]> {
  const out: string[] = [];
  for (const p of photos) {
    if (p.stored) out.push(p.stored);
    else {
      try {
        out.push(await shrink(p.url, 800, 0.78));
      } catch {
        // A photo the browser can't read is skipped rather than blocking the listing.
      }
    }
  }
  return out;
}
