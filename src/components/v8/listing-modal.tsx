"use client";

import { Share } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { Dialog } from "./dialog";
import { ListingView } from "./listing-view";
import { Toast } from "./toast";

// The listing as a pop-up over the page it was opened from (docs/theme-spec-v8.md 5.13). Closing goes back, so
// the address returns to the page underneath. Share copies the listing's link.
export function ListingModal({ id }: { id: string }) {
  const router = useRouter();
  const [toast, setToast] = useState("");
  const close = useCallback(() => router.back(), [router]);

  return (
    <>
      <Dialog
        label="Listing"
        onClose={close}
        width="max-w-[1064px]"
        actions={
          <button
            type="button"
            aria-label="Copy link to this listing"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${window.location.origin}/listings/${id}`);
                setToast("Copied link");
              } catch {
                setToast("Couldn't copy the link");
              }
            }}
            className="flex size-11 items-center justify-center rounded-full outline-none hover:bg-km-fill focus-visible:outline-2 focus-visible:outline-km-ink"
          >
            <Share className="size-5" aria-hidden="true" />
          </button>
        }
      >
        <ListingView id={id} modal />
      </Dialog>
      {toast ? <Toast text={toast} onClose={() => setToast("")} /> : null}
    </>
  );
}
