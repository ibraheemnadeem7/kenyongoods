import Link from "next/link";

// "Kenyon Market" as text: "Kenyon" medium, "Market" bold (docs/theme-spec-v8.md 5.1).
export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Kenyon Market, home"
      className="shrink-0 whitespace-nowrap rounded-sm text-[20px] leading-none tracking-[-0.02em] text-km-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-km-ink sm:text-[22px]"
    >
      <span className="font-medium">Kenyon</span> <span className="font-km-display font-bold">Market</span>
    </Link>
  );
}
