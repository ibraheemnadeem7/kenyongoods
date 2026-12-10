import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { supabaseConfigured, supabaseKey, supabaseUrl } from "./config";

// Runs before every page (via src/proxy.ts): refreshes the sign-in session and passes the updated cookies on,
// so signed-in people stay signed in. Doesn't redirect anyone; pages decide that themselves. `rewrite`: serve this
// other page instead, keeping the address in the browser (the main site's plain addresses, see src/proxy.ts).
export async function updateSession(request: NextRequest, rewrite?: URL) {
  const pass = () => (rewrite ? NextResponse.rewrite(rewrite, { request }) : NextResponse.next({ request }));
  let response = pass();
  if (!supabaseConfigured) return response;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Don't put code between creating the client and this call: it's what refreshes an expired session.
  await supabase.auth.getClaims();
  return response;
}
