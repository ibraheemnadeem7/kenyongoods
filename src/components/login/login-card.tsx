import { GoogleButton } from "./google-button";
import type { LoginContext } from "./login-context";

// Sign-in card. One button: there is no separate sign-up and no buyer/seller choice,
// because the first sign-in creates the account and every account can do both.
export function LoginCard({ next, heading, sub, failed = false }: LoginContext & { failed?: boolean }) {
  return (
    <div className="rounded-3xl bg-white p-6 ring-1 ring-black/[0.09] sm:p-10">
      <p className="text-[14px] font-medium text-[#5c566b]">@kenyon.edu only</p>
      <h1 className="mt-2 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink [text-wrap:balance] sm:text-[36px]">
        {heading}
      </h1>
      <p className="mt-3 text-[16px] leading-relaxed text-[#3f3a4b]">{sub}</p>

      {failed ? (
        <p role="alert" className="mt-6 rounded-xl bg-[#fdecec] px-3.5 py-2.5 text-[14px] font-medium text-[#9f1c1c]">
          That sign-in didn&rsquo;t work. Use your @kenyon.edu Google account and try again.
        </p>
      ) : null}
      <GoogleButton next={next} />

      <div className="mt-8 space-y-2 border-t border-black/[0.06] pt-5 text-[13px] leading-relaxed text-[#5c566b]">
        <p>New here? Signing in for the first time creates your account. There&rsquo;s no separate sign-up.</p>
        <p>
          Kenyon Market is part of a Kenyon research project. The first time you sign in, you&rsquo;ll see a short
          consent form before you start.
        </p>
      </div>
    </div>
  );
}
