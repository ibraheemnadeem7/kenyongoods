// Plain-English versions of Supabase Auth errors for the sign-in and sign-up forms (2026-12-08).
// Supabase returns a `code` on newer errors and a `message` on all of them, so both are checked.

type AuthErrorLike = { code?: string; message?: string; status?: number } | null | undefined;

export function authMessage(err: AuthErrorLike): string {
  const code = err?.code ?? "";
  const msg = (err?.message ?? "").toLowerCase();

  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) return "That email and password don't match. Try again, or reset your password.";
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) return "Confirm your email first. We just sent you a new code.";
  if (code === "user_already_exists" || msg.includes("already registered")) return "There's already an account with that email. Sign in instead.";
  if (code === "weak_password" || msg.includes("password should")) return "Pick a stronger password: at least 8 characters, with letters and numbers.";
  if (code === "otp_expired" || msg.includes("expired") || (msg.includes("invalid") && msg.includes("otp"))) return "That code is wrong or has expired. Check the newest email, or send a new code.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || msg.includes("rate limit")) return "Too many tries in a short time. Wait a minute and try again.";
  if (code === "same_password") return "That's your current password. Pick a new one.";
  // The database rule in 0006_email_accounts.sql rejects anything that isn't @kenyon.edu.
  if (msg.includes("database error saving new user") || msg.includes("kenyon.edu")) return "KenyonGoods is only for @kenyon.edu emails.";
  if (msg.includes("fetch") || msg.includes("network")) return "Couldn't reach KenyonGoods. Check your connection and try again.";
  return "Something went wrong. Try again in a moment.";
}

// Supabase answers a sign-up for an email that already has a confirmed account with a user that has no
// identities (so the form can't be used to find out who has an account). The form treats that as "already exists".
export const alreadyHasAccount = (user: { identities?: unknown[] | null } | null | undefined) =>
  !!user && Array.isArray(user.identities) && user.identities.length === 0;
