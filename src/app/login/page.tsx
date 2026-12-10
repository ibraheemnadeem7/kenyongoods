import Link from "next/link";
import { redirect } from "next/navigation";

import { loginContext } from "@/components/login/login-context";
import { Footer } from "@/components/v8/footer";
import { LoginExamples } from "@/components/v8/login-examples";
import { ui } from "@/components/v8/ui";
import { V9LoginPanel } from "@/components/v9/v9-login-panel";
import { V9Wordmark } from "@/components/v9/v9-wordmark";
import { supabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Sign in · KenyonGoods",
  description: "Sign in or create a KenyonGoods account with your Kenyon email to buy and sell.",
};

// Sign in (v8 layout in the v9 look, docs/feature-inventory.md 4.3). One account for buyers and sellers, no role choice.
// Since 2026-12-08: Kenyon email and password, with Create account in the same panel (no Google). ?mode=signup opens
// on Create account. ?next= is where to go afterwards; it also picks the line on top (/sell -> "list your item").
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const ctx = loginContext(params.next);

  // Already signed in? Skip this page.
  if (supabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (data?.claims) redirect(ctx.next);
  }

  return (
    <div className="flex min-h-screen flex-col bg-white font-km text-km-ink antialiased [&_button]:font-[inherit]">
      <header className="border-b border-km-line">
        <div className={`${ui.page} flex h-20 items-center justify-between`}>
          <V9Wordmark />
          <Link href="/" className={ui.secondaryPill}>
            Browse
          </Link>
        </div>
      </header>
      {/* Two columns from 1024px (2026-11-09): sign-in on the left, "One account does both" on the right.
          Phones and tablets: one column, examples underneath. */}
      <main className="mx-auto grid w-full max-w-[440px] flex-1 grid-cols-1 px-4 pb-24 pt-10 sm:pt-16 lg:max-w-[1040px] lg:grid-cols-[440px_minmax(0,1fr)] lg:items-start lg:gap-20 lg:pt-20">
        <div>
          <p className="mb-5 text-[14px] font-medium text-km-text-3">
            @kenyon.edu only{ctx.next !== "/" ? ` · ${ctx.heading}` : ""}
          </p>
          {params.error === "signin" ? (
            <p
              role="alert"
              className="mb-5 rounded-km-input bg-km-promo px-4 py-3 text-[14px] font-medium text-km-ink"
            >
              That link didn&rsquo;t work or has expired. Sign in below, or
              use the code from the email instead.
            </p>
          ) : null}
          <V9LoginPanel next={ctx.next} initialMode={params.mode === "signup" ? "signup" : "signin"} />

          <div
            className={`mt-8 space-y-2 border-t border-km-line pt-5 ${ui.meta}`}
          >
            <p>
              Used to sign in with Google? Tap Forgot password with the same
              Kenyon email to set a password. Your listings and messages stay.
            </p>
            <p>
              KenyonGoods is part of a Kenyon research project. The first time
              you sign in, you&rsquo;ll see a short consent form before you
              start.
            </p>
          </div>
        </div>

        <LoginExamples />
      </main>
      <Footer />
    </div>
  );
}
