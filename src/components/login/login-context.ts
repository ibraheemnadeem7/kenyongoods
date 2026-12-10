import { safeNext } from "@/lib/safe-next";

// Where to send someone after they sign in (checked by safeNext), and what the login page says on the way.
export type LoginContext = { next: string; heading: string; sub: string };

export function loginContext(raw: string | string[] | undefined): LoginContext {
  const next = safeNext(raw);

  if (next === "/sell" || next.startsWith("/sell/") || next.startsWith("/sell?")) {
    return { next, heading: "Sign in to list your item", sub: "You'll go straight to the listing form. The same account lets you buy, too." };
  }
  if (next.startsWith("/listings/")) {
    return { next, heading: "Sign in to see this item", sub: "Then you can message the seller, save it or claim it. The same account lets you sell, too." };
  }
  return { next, heading: "Sign in to KenyonGoods", sub: "One account for buying and selling." };
}
