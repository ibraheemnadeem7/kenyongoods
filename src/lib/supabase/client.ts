import { createBrowserClient } from "@supabase/ssr";

import { supabaseKey, supabaseUrl } from "./config";

// Supabase in the browser (client components). Sessions live in cookies, so the server sees them too.
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
