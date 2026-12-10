import type { ReactNode } from "react";

import { V2Footer } from "./v2-footer";
import { V2Header } from "./v2-header";

// Design v2 page frame: the .gg-v2 scope (tokens, fonts, paper ground), the header, a 1200px column and the footer.
// The home page passes query + onQuery so the header's search filters as you type.
export function V2Shell({
  email,
  active,
  query,
  onQuery,
  preview = false,
  children,
}: {
  email: string | null;
  active: "buy" | "sell" | null;
  query?: string;
  onQuery?: (q: string) => void;
  preview?: boolean; // signed out under npm run dev, on a page that normally needs sign-in
  children: ReactNode;
}) {
  return (
    <div className="gg-v2 flex min-h-screen flex-col">
      <V2Header email={email} active={active} query={query} onQuery={onQuery} />
      {preview ? (
        <p className="bg-(--gg-warning-tint) px-4 py-2 text-center text-[13px] text-(--gg-warning-ink)">
          Preview: you&rsquo;re not signed in. Outside of <code>npm run dev</code>, this page asks you to sign in first.
        </p>
      ) : null}
      <main className="mx-auto w-full max-w-[1264px] flex-1 px-4 sm:px-8">{children}</main>
      <V2Footer />
    </div>
  );
}
