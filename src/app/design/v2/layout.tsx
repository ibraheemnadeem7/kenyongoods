import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./v2.css";

import type { ReactNode } from "react";

// Design v2 preview (2026-10-31): the "Gambier Goods v2" look at /design/v2 (home), /design/v2/listings/[id] and
// /design/v2/sell. Loads the v2 fonts and tokens; each page draws its own frame (V2Shell) so the home page's search
// box can filter as you type. The live pages and the /design/v1 preview are untouched.
export default function DesignV2Layout({ children }: { children: ReactNode }) {
  return children;
}
