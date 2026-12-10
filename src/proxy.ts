import { NextResponse, type NextRequest } from "next/server";

import { toBase } from "@/components/v10/v10-paths";
import { updateSession } from "@/lib/supabase/proxy";

// The main site's plain addresses (2026-12-09, docs/decisions.md). Their pages live in src/app/v3/, so each request
// is served from there while the browser keeps the plain address: / is the Books page, then /browse, /listings/…,
// /messages/…, /sell/…, /u/…, /profile/edit and /impact.
const main = ["/browse", "/listings", "/messages", "/sell", "/u", "/profile/edit", "/impact"];

// Next.js 16 "proxy" (formerly middleware). Old addresses first: /v3/… (the main site's address for a while on
// 2026-12-09), /sell/messages/… and the original browse links (/?cat=…, /?type=…) get a redirect to their plain
// address, so old links, emails and bookmarks still land on the right page. Then the plain addresses are served from
// src/app/v3/. Every page request also keeps the Supabase session fresh.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const to = toBase(`${pathname}${search}`, "");
  if (to && !pathname.startsWith("/v2")) return NextResponse.redirect(new URL(to, request.url), 307);
  if (pathname === "/" || main.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const inner = request.nextUrl.clone();
    inner.pathname = pathname === "/" ? "/v3" : `/v3${pathname}`;
    return await updateSession(request, inner);
  }
  return await updateSession(request);
}

export const config = {
  // Skip Next's own files and images, so they load without a trip to Supabase.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
