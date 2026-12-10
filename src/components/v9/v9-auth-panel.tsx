"use client";

import { useState } from "react";

import { V9ForgotPassword } from "./v9-forgot-password";
import { V9SignInForm } from "./v9-sign-in-form";
import { V9SignUpForm } from "./v9-sign-up-form";
import { V9VerifyEmail } from "./v9-verify-email";

export type AuthMode = "signin" | "signup" | "verify" | "forgot";

const titles: Record<AuthMode, string> = {
  signin: "Welcome back",
  signup: "Create your account",
  verify: "Check your email",
  forgot: "Reset your password",
};

// Sign in and Create account in one place (2026-12-08): the sign-in pop-up (v9-sign-in-gate.tsx) and /login both
// use it. Two tabs on top; Create account leads to "Check your email" and Forgot password to its own two steps, all
// without leaving the panel. The email typed on one tab carries over to the others.
export function V9AuthPanel({ next, initialMode = "signin", onDone, headingLevel = "h2" }: { next: string; initialMode?: AuthMode; onDone: () => void; headingLevel?: "h1" | "h2" }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const Heading = headingLevel;
  const tab = (m: "signin" | "signup", label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => setMode(m)}
      className={`h-10 flex-1 rounded-full text-[15px] font-semibold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-km-ink ${mode === m ? "bg-white text-km-ink shadow-km-thumb" : "text-km-text-2 hover:text-km-ink"}`}
    >
      {label}
    </button>
  );

  return (
    <div>
      {mode === "signin" || mode === "signup" ? (
        <div role="tablist" aria-label="Sign in or create an account" className="mb-5 flex gap-1 rounded-full bg-km-fill p-1">
          {tab("signin", "Sign in")}
          {tab("signup", "Create account")}
        </div>
      ) : null}
      <Heading className="text-[24px] font-bold leading-8 tracking-[-0.01em] text-km-ink">{titles[mode]}</Heading>
      <p className="mb-5 mt-1 text-[15px] leading-6 text-km-text-2">
        {mode === "signup" ? "Kenyon students only. Takes about a minute." : mode === "signin" ? "Sign in with your Kenyon email and KenyonGoods password." : null}
      </p>

      {/* Both tabs stay mounted (just hidden), so switching tabs or going back from "Check your email" keeps what you typed. */}
      <div hidden={mode !== "signin"}>
        <V9SignInForm
          email={email}
          setEmail={setEmail}
          next={next}
          onDone={onDone}
          onForgot={() => setMode("forgot")}
          onUnconfirmed={(addr) => {
            setEmail(addr);
            setMode("verify");
          }}
        />
      </div>
      <div hidden={mode !== "signup"}>
        <V9SignUpForm
          email={email}
          setEmail={setEmail}
          next={next}
          onDone={onDone}
          onNeedsCode={(addr) => {
            setEmail(addr);
            setMode("verify");
          }}
          onHaveAccount={() => setMode("signin")}
        />
      </div>
      {mode === "verify" ? <V9VerifyEmail email={email} next={next} onDone={onDone} onBack={() => setMode("signup")} /> : null}
      {mode === "forgot" ? <V9ForgotPassword email={email} setEmail={setEmail} onDone={onDone} onBack={() => setMode("signin")} /> : null}
    </div>
  );
}
