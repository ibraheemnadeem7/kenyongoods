import { redirect } from "next/navigation";

import { ui } from "@/components/v8/ui";
import { V9NewPasswordForm } from "@/components/v9/v9-new-password-form";
import { V9Wordmark } from "@/components/v9/v9-wordmark";
import { viewerEmail } from "@/lib/viewer";

export const metadata = { title: "New password · KenyonGoods" };

// Set a new password after tapping the link in a reset email (2026-12-08). The link signs you in first
// (/auth/confirm or /auth/callback), so this page only needs the new password. Not signed in: back to /login.
export default async function ResetPasswordPage() {
  const email = await viewerEmail();
  if (!email) redirect("/login");
  return (
    <div className="flex min-h-screen flex-col bg-white font-km text-km-ink">
      <header className="border-b border-km-line">
        <div className={`${ui.page} flex h-20 items-center`}>
          <V9Wordmark />
        </div>
      </header>
      <main className="mx-auto w-full max-w-[440px] px-4 pb-24 pt-12">
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.02em]">Set a new password</h1>
        <p className="mb-6 mt-1 text-[15px] text-km-text-2">For {email}</p>
        <V9NewPasswordForm />
      </main>
    </div>
  );
}
