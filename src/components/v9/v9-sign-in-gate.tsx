"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { safeNext } from "@/lib/safe-next";

import { V9AuthPanel } from "./v9-auth-panel";
import { V9Wordmark } from "./v9-wordmark";

// Pages that never show the pop-up: the sign-in page itself, the email-link landings, and setting a new password.
const OPEN = ["/login", "/auth", "/reset-password"];
const DEV_SKIP = "kg-dev-skip-gate";

// The sign-in pop-up (2026-12-08, docs/decisions.md). KenyonGoods is Kenyon-only, so anyone who isn't signed in gets
// this over whatever page they opened: the page stays visible, blurred, behind it (so they see what's there), and
// Sign in / Create account happen right in the pop-up. When they finish, the page they opened reloads signed in.
// It can't be closed, and the page behind can't be clicked or tabbed to. While developing (npm run dev) there is a
// "Preview without signing in" link, so pages can still be checked without an account.
export function V9SignInGate({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const panel = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const [devSkip, setDevSkip] = useState(false);
  const dev = process.env.NODE_ENV === "development";

  useEffect(() => {
    if (!dev) return;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading this tab's choice once, after hydration
      setDevSkip(sessionStorage.getItem(DEV_SKIP) === "1");
    } catch {
      // storage blocked: just show the pop-up
    }
  }, [dev]);

  const show = !signedIn && !done && !devSkip && !OPEN.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // While it shows: no scrolling the page behind, and everything else on the page is inert (no clicks, no Tab).
  useEffect(() => {
    if (!show) return;
    const me = panel.current;
    const others = Array.from(document.body.children).filter((el) => !(me && el.contains(me)) && !el.hasAttribute("inert"));
    others.forEach((el) => el.setAttribute("inert", ""));
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("input, button")?.focus();
    return () => {
      others.forEach((el) => el.removeAttribute("inert"));
      document.body.style.overflow = scroll;
    };
  }, [show]);

  if (!show) return null;

  return (
    <div data-sign-in-gate className="fixed inset-0 z-[100] flex items-stretch justify-center bg-km-scrim backdrop-blur-[6px] font-km text-km-ink motion-safe:animate-[km-fade_200ms_ease-out] sm:items-center sm:p-6">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-title"
        className="relative flex w-full max-w-[480px] flex-col overflow-y-auto bg-white px-5 pb-6 pt-5 sm:max-h-[calc(100dvh-48px)] sm:rounded-km-panel sm:px-8 sm:pb-8 sm:pt-7 sm:shadow-km-menu [&_button]:font-[inherit] [&_input]:font-[inherit] [&_select]:font-[inherit]"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <V9Wordmark />
          <span className="rounded-full bg-(--w-tint) px-3 py-1 text-[13px] font-semibold text-(--w-brand)">@kenyon.edu only</span>
        </div>
        <p id="gate-title" className="mb-5 text-[15px] leading-6 text-km-text-2">
          KenyonGoods is a marketplace just for Kenyon students. Sign in or make an account to buy, sell and give away stuff on campus.
        </p>
        <V9AuthPanel
          next={safeNext(pathname)}
          onDone={() => {
            setDone(true);
            router.refresh();
          }}
        />
        <p className="mt-6 border-t border-km-line pt-4 text-[13px] leading-5 text-km-text-3">
          KenyonGoods is part of a Kenyon research project. The first time you sign in, you&rsquo;ll see a short consent form before you start.
        </p>
        {dev ? (
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.setItem(DEV_SKIP, "1");
              } catch {}
              setDevSkip(true);
            }}
            className="mt-3 self-start text-[13px] text-km-text-3 underline underline-offset-4"
          >
            Preview without signing in (npm run dev only)
          </button>
        ) : null}
      </div>
    </div>
  );
}
