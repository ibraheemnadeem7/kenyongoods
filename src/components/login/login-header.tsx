import Link from "next/link";

import { V7Logo } from "../market-v7/v7-logo";

const pill =
  "flex h-10 items-center rounded-full px-4 text-[15px] font-medium text-ink ring-1 ring-black/15 outline-none transition hover:ring-ink focus-visible:ring-2 focus-visible:ring-plum md:h-12 md:px-5";

// Login header: logo plus a way back to the listings. No purple button here, so the only purple action on the page is sign-in.
export function LoginHeader() {
  return (
    <header className="border-b border-black/[0.06] bg-white">
      <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 sm:px-6 md:py-4">
        <V7Logo />
        <nav aria-label="Login page" className="ml-auto flex items-center gap-3">
          <Link href="/" className={pill}>
            Browse
          </Link>
        </nav>
      </div>
    </header>
  );
}
