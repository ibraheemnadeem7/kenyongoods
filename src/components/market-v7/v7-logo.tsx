import { BrandLogo } from "../brand-logo";

// v4, v5 and v6 header logo: the shared wordmark.
// The "y" hangs below the other letters, so the image box is bottom-heavy. Moving it down 11% of its own
// height puts the main letters in the middle of the header row.
export function V7Logo() {
  return <BrandLogo className="h-7 translate-y-[11%] sm:h-10" />;
}
