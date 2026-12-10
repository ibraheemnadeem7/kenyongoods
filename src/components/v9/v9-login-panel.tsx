"use client";

import { useRouter } from "next/navigation";

import { type AuthMode, V9AuthPanel } from "./v9-auth-panel";

// /login's copy of the sign-in panel: when you're signed in, go on to ?next= (the page that sent you here).
export function V9LoginPanel({ next, initialMode }: { next: string; initialMode: AuthMode }) {
  const router = useRouter();
  return (
    <V9AuthPanel
      next={next}
      initialMode={initialMode}
      headingLevel="h1"
      onDone={() => {
        router.replace(next);
        router.refresh();
      }}
    />
  );
}
