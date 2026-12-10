import { NextResponse, type NextRequest } from "next/server";

import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

// Links in KenyonGoods emails (Supabase's default templates) come back here with a one-time ?code=. Swap it for a
// session, then go to ?next=. This only works in the browser that asked for the email; /auth/confirm works anywhere.
// If anything fails, back to /login with ?error=signin so the page can say so.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=signin&next=${encodeURIComponent(next)}`);
}
